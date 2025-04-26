const Express = require("express");
const Routes = Express.Router();

// Controllers
const Web3Controller = require('../controllers/web3')

Routes.get('/eth-value', Web3Controller.handlerWeb3);

module.exports = Routes;