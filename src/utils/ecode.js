// src/utils/ecode.js

export const ECODE_MESSAGE_MAP = {
    "OK.0000": "操作成功",
};

export function resolveEcodeMessage(meta) {
    if (!meta) return "请求失败";
    return ECODE_MESSAGE_MAP[meta.ecode] || meta.message || "请求失败";
}
