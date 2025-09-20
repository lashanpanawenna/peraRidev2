const ErrorHandler = require("../helpers/ErrorHandler");
const HttpStatus = require("../constants/httpStatus");
const SuccessHandler = require("../helpers/SuccessHandler");
const {
  mongoDbErrorCodes,
  SubscriptionTypes,
  Durations,
} = require("../constants/common");
const prisma = require("../lib/prisma-client");

class StationController {
  // Get all stations
  async getAllStations(req, res) {
    try {
      const stations = await prisma.station.findMany();
      return SuccessHandler.handle200("All stations", stations, res);
    } catch (err) {
      console.log("Error occurred while fetching all stations:", err);
      return ErrorHandler.handle500AndCustomError(err, res);
    }
  }

  // Get a station by id
  async getStationById(req, res) {
    try {
      const station = await prisma.station.findUnique({
        where: {
          id: req.params.id,
        },
      });
      if (!station) {
        return ErrorHandler.handle404("Station not found", res);
      }
      return SuccessHandler.handle200("Station", station, res);
    } catch (err) {
      console.log("Error occurred while fetching a station:", err);
      return ErrorHandler.handle500AndCustomError(err, res);
    }
  }

  // Create a new station
  async createStation(req, res) {
    try {
      // Extract fields from request body, and validate required fields
      const { name, location, latitude, longitude, qrValues } = req.body;
      if (!name || !location || !latitude || !longitude) {
        return ErrorHandler.handle400(
          "Please provide all the required fields (name, location, latitude, longitude)",
          res
        );
      }
      // Create a new station document and save it
      const station = await prisma.station.create({
        data: {
          name,
          location,
          latitude,
          longitude,
          qrValues: qrValues ? { create: qrValues } : null,
        },
      });
      return SuccessHandler.handle201("Station created", station, res);
    } catch (err) {
      console.log("Error occurred while creating a station:", err);
      if (err.code === mongoDbErrorCodes.duplicateKey) {
        return ErrorHandler.handle409(
          "Station name, Location, Latitude, Longitude, Qr code at a station must be unique",
          res
        );
      }
      return ErrorHandler.handle500AndCustomError(err, res);
    }
  }

  // Update a station by id
  async updateStationById(req, res) {
    try {
      // Update the station document with the provided fields
      const updatedStation = await prisma.station.update({
        where: {
          id: req.params.id,
        },
        data: req.body,
      });
      return SuccessHandler.handle200("Station updated", updatedStation, res);
    } catch (err) {
      console.log("Error occured during update", err);
      if (err.code === mongoDbErrorCodes.duplicateKey) {
        return ErrorHandler.handle409(
          "Station name, Location, Latitude, Longitude, Qr code at a station must be unique",
          res
        );
      }
      return ErrorHandler.handle500AndCustomError(err, res);
    }
  }

  // Delete a station by id
  async deleteStationById(req, res) {
    try {
      const deletedStation = await prisma.station.delete({
        where: {
          id: req.params.id,
        },
      });
      if (!deletedStation) {
        return ErrorHandler.handle404("Station not found", res);
      }
      return SuccessHandler.handle204(res);
    } catch (err) {
      return ErrorHandler.handle500AndCustomError(err, res);
    }
  }

  // Get all bikes at a station
  async getAllBikesAtStation(req, res) {
    try {
      const station = await prisma.station.findUnique({
        where: {
          id: req.params.id,
        },
      });
      if (!station) {
        return ErrorHandler.handle404("Station not found", res);
      }
      return SuccessHandler.handle200(
        "Bikes at station",
        station.qrValues,
        res
      );
    } catch (err) {
      return ErrorHandler.handle500AndCustomError(err, res);
    }
  }

  // //TODO: Implement real-time updates using socket.io
  // Get all bikes at a station in real-time
  async getAllBikesAtStationRealTime(req, res) {
    try {
      const stationId = req.params.id;
      // Implement real-time updates using watchStationChanges
      return res
        .status(HttpStatus.HTTP_200_OK)
        .json({ message: "Real-time updates not implemented" });
    } catch (err) {
      return ErrorHandler.handle500AndCustomError(err, res);
    }
  }

  // Get all bikes at all stations
  async getAllBikesAtAllStations(req, res) {
    try {
      // Get all stations and count bikes that are not null
      const stations = await prisma.station.findMany({
        where: {
          qrValues: {
            some: {
              bike: {
                not: null, // Filter qrValues that have a non-null bike
              },
            },
          },
        },
      });

      // Count bikes by looping through stations and counting qrValues with bikes
      const bikes = stations.reduce((count, station) => {
        return count + station.qrValues.filter((qr) => qr.bike !== null).length;
      }, 0);

      return SuccessHandler.handle200("Bikes at all stations", bikes, res);
    } catch (err) {
      return ErrorHandler.handle500AndCustomError(err, res);
    }
  }

  // Add new QR code to station
  async addQrCodeToStation(req, res) {
    try {
      const stationId = req.params.id;
      const { qrCode } = req.body;

      if (!stationId || !qrCode) {
        return ErrorHandler.handle400(
          "Please provide all the required fields (stationId, qrCode)",
          res
        );
      }

      // Find the station by ID and update the qrValues array by pushing the new qrCode
      const updatedStation = await prisma.station.update({
        where: { id: stationId },
        data: {
          qrValues: {
            push: { qr: qrCode }, // Pushing the new QR code to the qrValues array
          },
        },
      });

      if (!updatedStation) {
        return ErrorHandler.handle404("Station not found", res);
      }

      return SuccessHandler.handle200(
        "QR code added to station",
        updatedStation,
        res
      );
    } catch (err) {
      console.log("Error occurred while adding QR code to station:", err);
      return ErrorHandler.handle500AndCustomError(err, res);
    }
  }

  // Remove QR code from station
  async removeQrCodeFromStation(req, res) {
    try {
      const stationId = req.params.id;
      const { qrCode } = req.body;

      if (!stationId || !qrCode) {
        return ErrorHandler.handle400(
          "Please provide all the required fields (stationId, qrCode)",
          res
        );
      }

      // Find the station and remove the QR code from qrValues array
      const updatedStation = await prisma.station.update({
        where: { id: stationId },
        data: {
          qrValues: {
            // Prisma does not directly support $pull, so we need to filter out the QR code manually
            set: {
              // Update qrValues by filtering out the specific qrCode
              qrValues: {
                qr: { not: qrCode },
              },
            },
          },
        },
      });

      if (!updatedStation) {
        return ErrorHandler.handle404("Station or QR code not found", res);
      }

      return SuccessHandler.handle200(
        "QR code removed from station",
        updatedStation,
        res
      );
    } catch (err) {
      console.log("Error occurred while removing QR code from station:", err);
      return ErrorHandler.handle500AndCustomError(err, res);
    }
  }

  // Park bike at a QR in a station
  async parkBikeAtQr(req, res) {
    try {
      const { stationId, qrCode, bikeId } = req.body;

      if (!stationId || !qrCode || !bikeId) {
        return ErrorHandler.handle400(
          "Please provide all the required fields (stationId, qrCode, bikeId)",
          res
        );
      }

      // First, find the station and the QR code
      const station = await prisma.station.findUnique({
        where: { id: stationId },
        include: { qrValues: true }, // Include qrValues to check the data
      });

      if (!station) {
        return ErrorHandler.handle404("Station not found", res);
      }

      // Check if the QR code exists in qrValues
      const qrIndex = station.qrValues.findIndex((qr) => qr.qr === qrCode);

      if (qrIndex === -1) {
        return ErrorHandler.handle404("QR code not found", res);
      }

      // Update the bike ID for the QR code in the station
      const updatedStation = await prisma.station.update({
        where: { id: stationId },
        data: {
          qrValues: {
            update: {
              where: { qr: qrCode }, // Match QR code
              data: { bike: bikeId }, // Set the bike ID for the QR code
            },
          },
        },
      });

      if (!updatedStation) {
        return ErrorHandler.handle404("Failed to update station", res);
      }

      // Update the currentUser field in the Bike document
      const updatedBike = await prisma.bike.update({
        where: { id: bikeId },
        data: { currentUser: null },
      });

      if (!updatedBike) {
        return ErrorHandler.handle404("Bike not found", res);
      }

      return SuccessHandler.handle200("Bike parked at QR", updatedStation, res);
    } catch (err) {
      console.log("Error occurred while parking bike at QR:", err);
      return ErrorHandler.handle500AndCustomError(err, res);
    }
  }

  // Unpark bike at a QR in a station
  async unparkBikeAtQr(req, res) {
    try {
      // Get the userId from the request object, if not present return 401
      const userId = req.user.userId;
      if (!userId) {
        return ErrorHandler.handle401("Unauthorized", res);
      }

      // Find the user by userId, if not found return 404
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        return ErrorHandler.handle404("User not found", res);
      }

      // Extract fields from request body and validate required fields
      const { stationId, qrCode, bikeId } = req.body;
      if (!stationId || !qrCode || !bikeId) {
        return ErrorHandler.handle400(
          "Please provide all the required fields (stationId, qrCode, bikeId)",
          res
        );
      }

      // Charging logic from user balance
      if (user.subscription) {
        const { subscription, subscriptionActivatedDate } = user;
        const today = new Date();
        const subActivatedDate = new Date(subscriptionActivatedDate); // Ensure it's a Date object
        const timeElapsed = today.getTime() - subActivatedDate.getTime();
        if (
          (subscription === SubscriptionTypes.threeMonths &&
            timeElapsed > Durations.threeMonths) ||
          (subscription === SubscriptionTypes.sixMonths &&
            timeElapsed > Durations.sixMonths) ||
          (subscription === SubscriptionTypes.oneYear &&
            timeElapsed > Durations.oneYear)
        ) {
          // Subscription expired, check balance, if balance is less than pricePerRide, return 400
          // else, deduct pricePerRide from balance
          const pricings = await prisma.pricing.findFirst();
          const pricePerRide = pricings.pricePerRide;
          const userBalanceChange = user.balance - pricePerRide;
          if (userBalanceChange < 0) {
            return ErrorHandler.handle400(
              "Insufficient balance. Please top up your account",
              res
            );
          }
          user.balance = userBalanceChange;
          user.subscription = null;
          user.subscriptionActivatedDate = null;
          await prisma.user.update({
            where: { id: userId },
            data: {
              balance: userBalanceChange,
              subscription: null,
              subscriptionActivatedDate: null,
            },
          });
        }
      } else {
        // No subscription, check balance, if balance is less than pricePerRide, return 400
        // else, deduct pricePerRide from balance
        const pricings = await prisma.pricing.findFirst();
        const pricePerRide = pricings.pricePerRide;
        const userBalanceChange = user.balance - pricePerRide;
        if (userBalanceChange < 0) {
          return ErrorHandler.handle400(
            "Insufficient balance. Please top up your account",
            res
          );
        }
        user.balance = userBalanceChange;
        await prisma.user.update({
          where: { id: userId },
          data: { balance: userBalanceChange },
        });
      }

      // Update the QR code to unpark the bike
      const updatedStation = await prisma.station.update({
        where: { id: stationId },
        data: {
          qrValues: {
            updateMany: {
              where: { qr: qrCode },
              data: { bike: null },
            },
          },
        },
      });

      if (!updatedStation) {
        return ErrorHandler.handle404("Station or QR code not found", res);
      }

      // Update the currentUser field in the Bike document
      await prisma.bike.update({
        where: { id: bikeId },
        data: { currentUser: userId },
      });

      return SuccessHandler.handle200(
        "Bike unparked at QR, Unlocked for user",
        updatedStation,
        res
      );
    } catch (err) {
      console.log("Error occurred while unparking bike at QR:", err);
      return ErrorHandler.handle500AndCustomError(err, res);
    }
  }
}

module.exports = new StationController();
