<!-- src/views/apigw/groupDetail.vue -->
<template>
    <div class="settings-container border_red" style="min-width: 1200px">
        <el-card class="box-card" v-loading="loading">
            <template #header>
                <div style="display: flex; justify-content: space-between; align-items: center">
                    <span>分组详情</span>
                    <el-space>
                        <el-button @click="$router.push('/apigw/group')">返回列表</el-button>
                        <el-button type="primary" :icon="Refresh" @click="loadGroupDetail" :loading="loading">刷新</el-button>
                    </el-space>
                </div>
            </template>
            <el-descriptions :column="2" border>
                <el-descriptions-item label="分组名称">{{ groupInfo.name || "-" }}</el-descriptions-item>
                <el-descriptions-item label="分组ID">{{ groupInfo.id || "-" }}</el-descriptions-item>
                <el-descriptions-item label="备注" :span="2">{{ groupInfo.remark || "-" }}</el-descriptions-item>
                <el-descriptions-item label="创建时间">{{ formatDate(groupInfo.create_time) }}</el-descriptions-item>
                <el-descriptions-item label="更新时间">{{ formatDate(groupInfo.update_time) }}</el-descriptions-item>
            </el-descriptions>
        </el-card>
        <el-card class="box-card" style="margin-top: 15px">
            <template #header>
                <div style="display: flex; justify-content: space-between; align-items: center">
                    <span>域名绑定</span>
                    <el-space>
                        <span style="color: #909399; font-size: 12px">最多绑定 8 个独立域名</span>
                        <el-button type="primary" @click="openBindDialog">绑定域名</el-button>
                        <el-button type="primary" :icon="Refresh" @click="loadDomainList" :loading="domainLoading">刷新</el-button>
                    </el-space>
                </div>
            </template>
            <MyTable :data="domainList" :columns="domainColumns" v-loading="domainLoading">
                <template #status="{ row }">
                    <span class="status-item">
                        <span class="dot" :class="row.status === 1 ? 'dot-green' : 'dot-red'"></span>
                        {{ row.status === 1 ? "启用" : "禁用" }}
                    </span>
                </template>
                <template #create_time="{ row }">
                    {{ formatDate(row.create_time) }}
                </template>
                <template #operate="{ row }">
                    <el-button link type="danger" @click="handleUnbind(row)">解绑</el-button>
                </template>
            </MyTable>
        </el-card>
        <el-dialog :close-on-click-modal="false" draggable v-model="bindDialogVisible" title="绑定域名" width="500px" @close="resetBindForm">
            <el-form ref="bindFormRef" :model="bindForm" :rules="bindRules" label-width="100px">
                <el-form-item label="域名" prop="name">
                    <el-input v-model="bindForm.name" placeholder="请输入域名，如 api.example.com" @input="handleNameInput" />
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="bindDialogVisible = false">取消</el-button>
                <el-button type="primary" :loading="bindLoading" @click="submitBind">确定</el-button>
            </template>
        </el-dialog>
    </div>
</template>
<script>
import { ElMessageBox } from "element-plus";
import { Refresh } from "@element-plus/icons-vue";
import MyTable from "../../components/MyTable/MyTable.vue";
import { formatTime } from "../../utils/date.js";
import { withDelay } from "../../utils/common.js";
import { notify } from "../../utils/notify";
import { DetailGroup, ListDomain, BindDomain, UnbindDomain } from "../../api/apigw.js";

export default {
    name: "ApiGroupDetail",
    components: { MyTable },
    setup() {
        return {
            Refresh,
        };
    },
    data() {
        return {
            groupId: "",
            groupInfo: {},
            loading: false,
            domainList: [],
            domainLoading: false,
            domainColumns: [
                { label: "#", prop: "inx" },
                { label: "域名", prop: "name" },
                { label: "状态", slot: "status" },
                { label: "创建时间", slot: "create_time" },
                { label: "操作", slot: "operate" },
            ],
            bindDialogVisible: false,
            bindLoading: false,
            bindForm: { name: "" },
            bindRules: {
                name: [
                    { required: true, message: "请输入域名", trigger: "blur" },
                    {
                        pattern: /^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/,
                        message: "域名格式不正确",
                        trigger: "blur",
                    },
                ],
            },
        };
    },
    methods: {
        formatDate(time) {
            if (!time) return "-";
            return formatTime(time);
        },
        async loadGroupDetail() {
            this.loading = true;
            try {
                const res = await withDelay(() => DetailGroup(this.groupId));
                this.groupInfo = res.payload || {};
            } catch (err) {
                notify.error({ title: "获取分组详情失败", message: err?.data || err });
                this.groupInfo = {};
            } finally {
                this.loading = false;
            }
        },
        async loadDomainList() {
            this.domainLoading = true;
            try {
                const res = await withDelay(() => ListDomain(this.groupId));
                const rawList = res.payload?.items || [];
                this.domainList = rawList.map((item, idx) => ({
                    ...item,
                    inx: idx + 1,
                }));
            } catch (err) {
                this.domainList = [];
                notify.error({ title: "获取域名列表失败", message: err?.data || err });
            } finally {
                this.domainLoading = false;
            }
        },
        openBindDialog() {
            this.bindForm = { name: "" };
            this.bindDialogVisible = true;
            this.$nextTick(() => {
                this.$refs.bindFormRef?.clearValidate();
            });
        },
        resetBindForm() {
            this.bindForm = { name: "" };
            this.$refs.bindFormRef?.clearValidate();
        },
        handleNameInput() {
            this.$refs.bindFormRef?.clearValidate("name");
        },
        async submitBind() {
            const form = this.$refs.bindFormRef;
            if (!form) {
                notify.warning({ title: "表单未就绪", message: "请稍后重试" });
                return;
            }
            try {
                await form.validate();
            } catch {
                return;
            }
            this.bindLoading = true;
            try {
                await BindDomain(this.groupId, { name: this.bindForm.name });
                notify.success({ title: "域名绑定成功" });
                this.bindDialogVisible = false;
                this.loadDomainList();
            } catch (err) {
                notify.error({ title: "绑定失败", message: err?.data || err });
            } finally {
                this.bindLoading = false;
            }
        },
        async handleUnbind(row) {
            try {
                await ElMessageBox.confirm(`确认解绑域名「${row.name}」？`, "提示", {
                    confirmButtonText: "确定",
                    cancelButtonText: "取消",
                    type: "warning",
                });
            } catch {
                return;
            }
            try {
                await UnbindDomain(this.groupId, row.id);
                notify.success({ title: "域名解绑成功" });
                this.loadDomainList();
            } catch (err) {
                notify.error({ title: "域名解绑失败", message: err?.data || err });
            }
        },
    },
    created() {
        this.groupId = this.$route.params.id;
        this.loadGroupDetail();
        this.loadDomainList();
    },
};
</script>
<style scoped lang="less">
.status-item {
    gap: 6px;
    display: inline-flex;
    align-items: center;
}
.dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    display: inline-block;
}
.dot-green {
    background-color: #00b42a;
}
.dot-red {
    background-color: #f53f3f;
}
</style>
