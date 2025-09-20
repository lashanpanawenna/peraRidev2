const JwtHandler = require("../helpers/JwtHandler");
const ErrorHandler = require("../helpers/ErrorHandler");

class JwtMiddleware {
  constructor() {
    this.verifyAccessToken = this.verifyAccessToken.bind(this);
    this.verifyTokenAndAccountId = this.verifyTokenAndAccountId.bind(this);
    this.verifyTokenAndAdmin = this.verifyTokenAndAdmin.bind(this);
    this.verifyRefreshToken = this.verifyRefreshToken.bind(this);
  }

  //! Verify Token
  verifyAccessToken(req, res, next) {
    const cookies = req.cookies;
    if (cookies) {
      const token = cookies.access;
      if (token) {
        try {
          const payload = JwtHandler.verifyAccessToken(token);
          req.user = payload;
          next();
        } catch (err) {
          return ErrorHandler.handle500AndCustomError(err, res);
        }
      } else {
        return ErrorHandler.handle401("Unauthorized", res);
      }
    } else {
      return ErrorHandler.handle401("Unauthorized", res);
    }
  }

  //! Verify Token and Account Id
  verifyTokenAndAccountId(req, res, next) {
    this.verifyAccessToken(req, res, () => {
      if (req.params.userId) {
        if (req.user.userId === req.params.userId) {
          next();
        } else {
          return ErrorHandler.handle403("Forbidden", res);
        }
      } else {
        return ErrorHandler.handle400("Account id required", res);
      }
    });
  }

  //! Verify Token and Admin
  verifyTokenAndAdmin(req, res, next) {
    this.verifyAccessToken(req, res, () => {
      if (req.user.isAdmin) {
        next();
      } else {
        return ErrorHandler.handle403("Forbidden", res);
      }
    });
  }

  //! Verify Refresh Token
  verifyRefreshToken(req, res, next) {
    const cookies = req.cookies;
    if (cookies) {
      const refreshToken = cookies.refresh;
      if (refreshToken) {
        try {
          const payload = JwtHandler.verifyRefreshToken(refreshToken);
          req.user = payload;
          next();
        } catch (err) {
          return ErrorHandler.handle500AndCustomError(err, res);
        }
      } else {
        return ErrorHandler.handle401("Unauthorized", res);
      }
    } else {
      return ErrorHandler.handle401("Unauthorized", res);
    }
  }
}

module.exports = new JwtMiddleware();
