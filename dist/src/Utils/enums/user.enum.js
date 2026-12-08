"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.flagEnum = exports.TokenTypeEnum = exports.signatureEnum = exports.providerEnum = exports.roleEnum = exports.genderEnum = void 0;
var genderEnum;
(function (genderEnum) {
    genderEnum[genderEnum["MALE"] = 0] = "MALE";
    genderEnum[genderEnum["FEMALE"] = 1] = "FEMALE";
})(genderEnum || (exports.genderEnum = genderEnum = {}));
;
var roleEnum;
(function (roleEnum) {
    roleEnum[roleEnum["USER"] = 0] = "USER";
    roleEnum[roleEnum["ADMIN"] = 1] = "ADMIN";
})(roleEnum || (exports.roleEnum = roleEnum = {}));
;
var providerEnum;
(function (providerEnum) {
    providerEnum[providerEnum["SYSTEM"] = 0] = "SYSTEM";
    providerEnum[providerEnum["GOOGLE"] = 1] = "GOOGLE";
})(providerEnum || (exports.providerEnum = providerEnum = {}));
;
var signatureEnum;
(function (signatureEnum) {
    signatureEnum[signatureEnum["USER"] = 0] = "USER";
    signatureEnum[signatureEnum["ADMIN"] = 1] = "ADMIN";
})(signatureEnum || (exports.signatureEnum = signatureEnum = {}));
;
var TokenTypeEnum;
(function (TokenTypeEnum) {
    TokenTypeEnum[TokenTypeEnum["ACCESS"] = 0] = "ACCESS";
    TokenTypeEnum[TokenTypeEnum["REFRESH"] = 1] = "REFRESH";
})(TokenTypeEnum || (exports.TokenTypeEnum = TokenTypeEnum = {}));
var flagEnum;
(function (flagEnum) {
    flagEnum["LogoutFromAll"] = "Logout_From_All";
    flagEnum["Logout"] = "Logout";
})(flagEnum || (exports.flagEnum = flagEnum = {}));
;
