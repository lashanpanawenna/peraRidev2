const stationRouter = require("express").Router();
const StationController = require("../controllers/StationController");
const JwtMiddleware = require("../middleware/JwtMiddleware");

// Get all stations
stationRouter.get(
  "/all",
  JwtMiddleware.verifyAccessToken,
  StationController.getAllStations
);

// Get a station by id
stationRouter.get(
  "/:id",
  JwtMiddleware.verifyAccessToken,
  StationController.getStationById
);

// Create a new station
stationRouter.post(
  "/create",
  JwtMiddleware.verifyTokenAndAdmin,
  StationController.createStation
);

// Update a station by id
stationRouter.put(
  "/:id",
  JwtMiddleware.verifyTokenAndAdmin,
  StationController.updateStationById
);

// Delete a station by id
stationRouter.delete(
  "/:id",
  JwtMiddleware.verifyTokenAndAdmin,
  StationController.deleteStationById
);

// Get all bikes at a station
stationRouter.get(
  "/bikes/:id",
  JwtMiddleware.verifyAccessToken,
  StationController.getAllBikesAtStation
);
stationRouter.get(
  "/real-time-bikes/:id",
  JwtMiddleware.verifyAccessToken,
  StationController.getAllBikesAtStationRealTime
);

// get all bikes at all stations
stationRouter.get(
  "/all/bikes-count",
  StationController.getAllBikesAtAllStations
);

// add new qr code to station
stationRouter.put("/add-qr/:id", StationController.addQrCodeToStation);

// remove qr code from station
stationRouter.put("/remove-qr/:id", StationController.removeQrCodeFromStation);

// park bike at a qr in a station
stationRouter.put("/park/bike", StationController.parkBikeAtQr);

// unpark bike at a qr in a station
stationRouter.put("/unpark/bike", StationController.unparkBikeAtQr);

/**
 * complete end points for station
 * 1. all - GET - http://localhost:5000/api/station/all
 * 2. :id - GET - http://localhost:5000/api/station/:id
 * 3. create - POST - http://localhost:5000/api/station/create
 * 4. :id - PUT - http://localhost:5000/api/station/:id
 * 5. :id - DELETE - http://localhost:5000/api/station/:id
 * 6. bikes/:id - GET - http://localhost:5000/api/station/bikes/:id
 * 7. real-time-bikes/:id - GET - http://localhost:5000/api/station/real-time-bikes/:id
 * 8. all-bikes-count - GET - http://localhost:5000/api/station/all/bikes-count
 * 9. add-qr/:id - PUT - http://localhost:5000/api/station/add-qr/:id
 * 10. remove-qr/:id - PUT - http://localhost:5000/api/station/remove-qr/:id
 * 11. park-bike - PUT - http://localhost:5000/api/station/park/bike
 * 12. unpark-bike/:id - PUT - http://localhost:5000/api/station/unpark/bike/:id
 */

module.exports = stationRouter;
