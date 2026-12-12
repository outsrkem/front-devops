// src/api/basic.js

import ajax from "./ajax.js";

/** *********************************用户相关**************************************************** */
export const login = (data) => ajax("/api/uias/v1/user/signin", "POST", null, data);
export const logout = () => ajax("/api/uias/v1/user/logout", "POST");
export const basicInfo = () => ajax("/api/uias/v1/uias/user/basicInfo", "GET", null, null);
