
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
require("dotenv").config();

const User = require("../models/User");
const Provider = require("../models/Provider");
const Service = require("../models/Service");
const Booking = require("../models/Booking");
const Payment = require("../models/Payment");
const Review = require("../models/Review");
const ProviderAvailability = require("../models/ProviderAvailability");

const DATA_PATH = path.join(__dirname, "../data/Clean");

function readCSV(fileName) {
  return new Promise((resolve, reject) => {
    const results = [];

    fs.createReadStream(path.join(DATA_PATH, fileName))
      .pipe(csv())
      .on("data", (row) => results.push(row))
      .on("end", () => resolve(results))
      .on("error", reject);
  });
}

async function importData() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected!");

    const [
      customers,
      providers,
      services,
      bookings,
      payments,
      reviews,
      availability
    ] = await Promise.all([
      readCSV("customers.csv"),
      readCSV("providers.csv"),
      readCSV("services.csv"),
      readCSV("bookings.csv"),
      readCSV("payments.csv"),
      readCSV("reviews.csv"),
      readCSV("provider_availability.csv")
    ]);

    // One random password hash for synthetic accounts.
    // The original password is never stored or displayed.
    const randomPassword = crypto.randomBytes(32).toString("hex");
    const hashedPassword = await bcrypt.hash(randomPassword, 10);

    // 1. IMPORT SERVICES
    const serviceOps = services.map(item => ({
      updateOne: {
        filter: { serviceId: item.service_id },
        update: {
          $set: {
            category: item.category,
            serviceName: item.service_name,
            minPrice: Number(item.min_price_pkr) || 0,
            maxPrice: Number(item.max_price_pkr) || 0
          }
        },
        upsert: true
      }
    }));

    if (serviceOps.length) {
      await Service.bulkWrite(serviceOps, { ordered: false });
    }

    console.log("Services imported successfully!");

    // 2. IMPORT CUSTOMERS
    const customerIds = customers.map(c => c.customer_id);
    const customerEmails = customers.map(c => c.email);

    const existingUsers = await User.find({
      $or: [
        { customerId: { $in: customerIds } },
        { email: { $in: customerEmails } }
      ]
    });

    const customerById = new Map();
    const customerByEmail = new Map();

    for (const user of existingUsers) {
      customerByEmail.set(user.email, user);

      if (user.role === "Customer" && user.customerId) {
        customerById.set(user.customerId, user);
      }
    }

    const customerOps = [];

    for (const item of customers) {
      const existing =
        customerById.get(item.customer_id) ||
        customerByEmail.get(item.email);

      // Never overwrite Admin or Provider accounts.
      if (existing && existing.role !== "Customer") {
        continue;
      }

      const data = {
        customerId: item.customer_id,
        name: item.full_name,
        email: item.email,
        phone: item.phone,
        area: item.area,
        city: item.city,
        gender: item.gender,
        preferredLanguage: item.preferred_language,
        signupDate: new Date(item.signup_date)
      };

      customerOps.push({
        updateOne: {
          filter: existing
            ? { _id: existing._id }
            : { email: item.email },
          update: {
            $set: data,
            $setOnInsert: {
              password: hashedPassword,
              role: "Customer"
            }
          },
          upsert: true
        }
      });
    }

    if (customerOps.length) {
      await User.bulkWrite(customerOps, { ordered: false });
    }

    console.log("Customers imported successfully!");

    // 3. IMPORT PROVIDER USERS
    const providerEmails = providers.map(
      item => `${item.provider_id.toLowerCase()}@sahulat.local`
    );

    const existingProviderUsers = await User.find({
      email: { $in: providerEmails }
    });

    const providerUserMap = new Map(
      existingProviderUsers.map(user => [user.email, user])
    );

    for (const user of existingProviderUsers) {
      if (user.role !== "Provider") {
        throw new Error(
          `Provider email conflict: ${user.email}`
        );
      }
    }

    const providerUserOps = providers.map(item => {
      const email =
        `${item.provider_id.toLowerCase()}@sahulat.local`;

      return {
        updateOne: {
          filter: { email },
          update: {
            $setOnInsert: {
              name: item.provider_name,
              email,
              password: hashedPassword,
              role: "Provider"
            }
          },
          upsert: true
        }
      };
    });

    if (providerUserOps.length) {
      await User.bulkWrite(providerUserOps, { ordered: false });
    }

    // Refresh provider users after insertion.
    const allProviderUsers = await User.find({
      email: { $in: providerEmails },
      role: "Provider"
    });

    const providerUserMapFinal = new Map(
      allProviderUsers.map(user => [user.email, user])
    );

    // 4. IMPORT PROVIDERS
    const providerOps = [];

    for (const item of providers) {
      const email =
        `${item.provider_id.toLowerCase()}@sahulat.local`;

      const user = providerUserMapFinal.get(email);

      if (!user) continue;

      const isVerified =
        item.verified?.toLowerCase() === "true";

      providerOps.push({
        updateOne: {
          filter: { providerId: item.provider_id },
          update: {
            $set: {
              providerId: item.provider_id,
              user: user._id,
              providerName: item.provider_name,
              serviceId: item.service_id,
              serviceCategory: item.category,
              areasServed: (item.areas_served || "")
                .split(";")
                .map(area => area.trim())
                .filter(Boolean),
              ratingAvg: Number(item.rating_avg) || 0,
              yearsExperience:
                Number(item.years_experience) || 0,
              verified: isVerified,
              status: isVerified ? "Verified" : "Pending",
              joinedDate: new Date(item.joined_date)
            }
          },
          upsert: true
        }
      });
    }

    if (providerOps.length) {
      await Provider.bulkWrite(providerOps, { ordered: false });
    }

    console.log("Providers imported successfully!");

    // CREATE ID MAPS
    const [allUsers, allProviders, allServices] =
      await Promise.all([
        User.find({ role: "Customer" }),
        Provider.find(),
        Service.find()
      ]);

    const customerMap = new Map(
      allUsers.map(user => [user.customerId, user._id])
    );

    const providerMap = new Map(
      allProviders.map(provider => [
        provider.providerId,
        provider._id
      ])
    );

    const serviceMap = new Map(
      allServices.map(service => [
        service.serviceId,
        service
      ])
    );

    // 5. IMPORT BOOKINGS
    const bookingOps = [];

    for (const item of bookings) {
      const customerId = customerMap.get(item.customer_id);
      const providerId = providerMap.get(item.provider_id);
      const service = serviceMap.get(item.service_id);

      if (!customerId || !service) continue;

      const originalStatus = item.status;

      const statusMap = {
        Pending: "Requested",
        Confirmed: "Accepted",
        "No-show": "Cancelled"
      };

      const allowedStatuses = [
        "Requested",
        "Accepted",
        "On the way",
        "In Progress",
        "Completed",
        "Cancelled"
      ];

      const status = statusMap[originalStatus] ||
        (allowedStatuses.includes(originalStatus)
          ? originalStatus
          : "Requested");

      bookingOps.push({
        updateOne: {
          filter: { bookingId: item.booking_id },
          update: {
            $set: {
              bookingId: item.booking_id,
              customer: customerId,
              provider: providerId || null,
              serviceId: item.service_id,
              serviceName: service.serviceName,
              category: service.category,
              area: item.area,
              address: item.area || "Not provided",
              trackingNumber: `SH-DATA-${item.booking_id}`,
              bookedAt: new Date(item.booked_at),
              scheduledFor: new Date(item.scheduled_for),
              quotedPrice:
                Number(item.quoted_price_pkr) || 0,
              channel: item.channel || "App",
              sourceStatus: originalStatus,
              status,
              statusHistory: [{ status }]
            }
          },
          upsert: true
        }
      });
    }

    if (bookingOps.length) {
      await Booking.bulkWrite(bookingOps, { ordered: false });
    }

    console.log("Bookings imported successfully!");

    // CREATE BOOKING MAP
    const allBookings = await Booking.find();

    const bookingMap = new Map(
      allBookings.map(booking => [
        booking.bookingId,
        booking
      ])
    );

    // 6. IMPORT PAYMENTS
    const paymentOps = [];

    for (const item of payments) {
      const booking = bookingMap.get(item.booking_id);

      if (!booking) continue;

      paymentOps.push({
        updateOne: {
          filter: { paymentId: item.payment_id },
          update: {
            $set: {
              paymentId: item.payment_id,
              customer: booking.customer,
              booking: booking._id,
              amount: Number(item.amount_pkr) || 0,
              method: item.method || "Wallet",
              paidAt: new Date(item.paid_at),
              isFlaggedFraud:
                item.is_flagged_fraud?.toLowerCase() === "true",
              idempotencyKey: `import-${item.payment_id}`,
              status: "Paid"
            }
          },
          upsert: true
        }
      });
    }

    if (paymentOps.length) {
      await Payment.bulkWrite(paymentOps, { ordered: false });
    }

    console.log("Payments imported successfully!");

    // 7. IMPORT REVIEWS
    const reviewOps = [];

    for (const item of reviews) {
      const booking = bookingMap.get(item.booking_id);

      if (!booking || !booking.provider) continue;

      reviewOps.push({
        updateOne: {
          filter: { reviewId: item.review_id },
          update: {
            $set: {
              reviewId: item.review_id,
              customer: booking.customer,
              provider: booking.provider,
              booking: booking._id,
              rating: Number(item.rating) || 1,
              comment: item.comment || "",
              reviewedAt: new Date(item.reviewed_at)
            }
          },
          upsert: true
        }
      });
    }

    if (reviewOps.length) {
      await Review.bulkWrite(reviewOps, { ordered: false });
    }

    console.log("Reviews imported successfully!");

    // 8. IMPORT PROVIDER AVAILABILITY
    const availabilityOps = [];

    for (const item of availability) {
      const providerId = providerMap.get(item.provider_id);

      if (!providerId) continue;

      const availabilityId =
        `${item.provider_id}-${item.date}-${item.slot}`;

      availabilityOps.push({
        updateOne: {
          filter: { availabilityId },
          update: {
            $set: {
              availabilityId,
              provider: providerId,
              date: new Date(item.date),
              slot: item.slot
            }
          },
          upsert: true
        }
      });
    }

    if (availabilityOps.length) {
      await ProviderAvailability.bulkWrite(
        availabilityOps,
        { ordered: false }
      );
    }

    console.log("Provider Availability imported successfully!");

    console.log("All CSV files imported successfully!");

    console.log({
      customers: customers.length,
      providers: providers.length,
      services: services.length,
      bookings: bookings.length,
      payments: payments.length,
      reviews: reviews.length,
      availability: availability.length
    });

  } catch (error) {
    console.error("Import Error:", error);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

importData();
