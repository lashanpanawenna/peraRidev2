const HttpStatus = require("../constants/httpStatus");

class SuccessHandler {
  //! Handle 200 response
  handle200(message, data, res) {
    if (message && data) {
      return res.status(HttpStatus.HTTP_200_OK).json({ message, data });
    }
    if (message) {
      return res.status(HttpStatus.HTTP_200_OK).json({ message });
    }
    if (data) {
      return res.status(HttpStatus.HTTP_200_OK).json({ data });
    }
    return res.status(HttpStatus.HTTP_200_OK).json();
  }

  //! Handle 201 response
  handle201(message, data, res) {
    if (message && data) {
      return res.status(HttpStatus.HTTP_200_OK).json({ message, data });
    }
    if (message) {
      return res.status(HttpStatus.HTTP_200_OK).json({ message });
    }
    if (data) {
      return res.status(HttpStatus.HTTP_200_OK).json({ data });
    }
    return res.status(HttpStatus.HTTP_200_OK).json();
  }

  //! Handle 204 response
  handle204(res) {
    return res.status(HttpStatus.HTTP_204_NO_CONTENT).json();
  }
}

module.exports = new SuccessHandler();
