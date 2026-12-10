// src/utils/notify.ts
import { ElNotification } from "element-plus";
import type { NotificationHandle, NotificationOptions } from "element-plus";
export type NotifyType = "success" | "warning" | "error" | "info";
export type NotifyInput =
    | string
    | {
          title?: string;
          message?: string;
          dangerouslyUseHTMLString?: boolean;
          onClick?: () => void;
          onClose?: () => void;
          duration?: number;
      }
    | null
    | undefined;
// Default configuration
export const NOTIFY_CONFIG = {
    duration: 3000,
    position: "top-right" as const,
    showClose: true,
    offset: 16,
    grouping: true,
    progress: true,
} as const;
// Default duration by type
export const DURATION_BY_TYPE: Record<NotifyType, number> = {
    success: 3000,
    warning: 4000,
    error: 5000,
    info: 3500,
};
// Default text by type (used when the caller does not provide one)
export const DEFAULT_TEXT_BY_TYPE: Record<NotifyType, string> = {
    success: "操作成功",
    warning: "请注意",
    error: "操作失败",
    info: "提示信息",
};
// Per‑type override configuration
export const TYPE_OVERRIDES: Partial<Record<NotifyType, Partial<typeof NOTIFY_CONFIG>>> = {
    // error: { duration: 0, showClose: true }, // 错误消息常驻，手动关闭
};
// Resolve the final payload from the input
function resolvePayload(type: NotifyType, content: NotifyInput) {
    if (typeof content === "string") {
        return { title: undefined, message: content };
    }
    const inputTitle = content?.title;
    const inputMessage = content?.message;

    let finalMessage: string | undefined;
    if (inputMessage != null) {
        finalMessage = inputMessage;
    } else if (!inputTitle) {
        // 既没有message，也没有title，才填充默认文案
        finalMessage = DEFAULT_TEXT_BY_TYPE[type];
    } else {
        // 有title但是无message，message置undefined，不再显示默认文本
        finalMessage = undefined;
    }

    return {
        title: inputTitle,
        message: finalMessage,
        dangerouslyUseHTMLString: content?.dangerouslyUseHTMLString,
        onClick: content?.onClick,
        onClose: content?.onClose,
    };
}
// Factory function: creates a notify method for the specified type
function createNotify(type: NotifyType) {
    return (content: NotifyInput, duration?: number): NotificationHandle => {
        const payload = resolvePayload(type, content);
        // 支持对象参数内携带duration
        const innerDuration = typeof content === "object" ? content?.duration : undefined;
        return ElNotification({
            ...NOTIFY_CONFIG,
            ...TYPE_OVERRIDES[type],
            type,
            ...payload,
            duration: duration ?? innerDuration ?? DURATION_BY_TYPE[type] ?? NOTIFY_CONFIG.duration,
        });
    };
}
interface NotifyApi {
    (options: Omit<NotificationOptions, "type"> & { type: NotifyType }): NotificationHandle;
    success: ReturnType<typeof createNotify>;
    warning: ReturnType<typeof createNotify>;
    error: ReturnType<typeof createNotify>;
    info: ReturnType<typeof createNotify>;
}
// @ts‑ignore
export const notify: NotifyApi = (options) => {
    const { type, duration, ...restOpts } = options;
    return ElNotification({
        ...NOTIFY_CONFIG,
        ...TYPE_OVERRIDES[type],
        type,
        ...restOpts,
        duration: duration ?? DURATION_BY_TYPE[type] ?? NOTIFY_CONFIG.duration,
    });
};
notify.success = createNotify("success");
notify.warning = createNotify("warning");
notify.error = createNotify("error");
notify.info = createNotify("info");
export default notify;
// ---------------- 使用示例 ----------------
// 方式1
// notify.success("保存成功");
// notify.error("网络异常");
// notify.success({ title: "发布成功", duration:2000 }) // ✅现在只显示标题【发布成功】，不再带出“操作成功”
// 方式2
// notify({
//   title: "成功",
//   message: "新建分组成功",
//   type: "success",
// });
// Close manually
// const handle = notify.error("加载失败");
// setTimeout(() => handle.close(), 1000);
