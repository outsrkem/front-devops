// src/api/index.js

import ajax from "../api/ajax.js";

// export const login = (data) => ajax('/uias/v1/user/signin', 'POST', null, data)
export const logout = () => ajax("/api/uias/v1/user/logout", "POST");
export const basicInfo = () => ajax("/api/uias/v1/uias/user/basicInfo", "GET", null, null);
export const getService = () => ajax("/api/uias/internal/v1/uias/service", "GET", null, null);

export const CreateService = (data) => ajax(`/api/uias/internal/v1/uias/service`, "POST", null, data);
export const DeleteService = (data) => ajax(`/api/uias/internal/v1/uias/service`, "DELETE", null, data);
export const GetActions = (params, paths) => ajax(`/api/uias/internal/v1/uias/${paths.sid}/actions`, "GET", params, null);
export const GetPolicies = (params, paths) => ajax(`/api/uias/internal/v1/uias/${paths.sid}/policy`, "GET", params, null);

// /internal/v1/uias/cd897ee4cf1e41e49f9014a240afda9b/actions
export const CreateAction = (paths, data) => ajax(`/api/uias/internal/v1/uias/${paths.sid}/actions`, "POST", null, data);
// PATCH /internal/v1/uias/cd897ee4cf1e41e49f9014a240afda9b/actions
export const EditAction = (paths, data) => ajax(`/api/uias/internal/v1/uias/${paths.sid}/actions`, "PATCH", null, data);
// DELETE /internal/v1/uias/actions/e94994cb7e2c4d929e516ea593d4154d
export const DeleteAction = (paths, data) => ajax(`/api/uias/internal/v1/uias/${paths.sid}/actions`, "DELETE", null, data);

// POST /internal/v1/uias/:service_id/policy
export const CreatePolicy = (paths, data) => ajax(`/api/uias/internal/v1/uias/${paths.sid}/policy`, "POST", null, data);

// DELETE /internal/v1/uias/policy/aa5094655146465b84072290e7c7c459
export const DeletePolicy = (paths, data) => ajax(`/api/uias/internal/v1/uias/${paths.sid}/policy`, "DELETE", null, data);
export const EditPolicy = (paths, data) => ajax(`/api/uias/internal/v1/uias/${paths.sid}/policy`, "PATCH", null, data);
