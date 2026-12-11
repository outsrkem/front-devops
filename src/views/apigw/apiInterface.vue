<!-- src/views/apigw/lcCaCert.vue -->
<template>
    <div class="settings-container border_red" style="min-width: 1200px">
        <el-card class="box-card">
            <div class="clearfix my_refresh" style="display: flex; justify-content: space-between; align-items: center">
                <el-space>
                    <el-select v-model="selectedGroupId" placeholder="选择分组筛选" style="width: 260px" @change="handleGroupChange" popper-max-height="600px">
                        <el-option label="全部分组" value="all" />
                        <el-option v-for="item in groupList" :key="item.id" :label="item.name" :value="item.id" />
                    </el-select>
                    <el-button type="primary" @click="openGroupSelectDialog">新建</el-button>
                    <el-button text bg type="primary" @click="batchOffline">下线</el-button>
                    <el-button text bg type="primary" @click="batchPublish">发布</el-button>
                </el-space>
                <div>
                    <el-button type="primary" :icon="Refresh" @click="onRefresh" :loading="loading">刷新</el-button>
                </div>
            </div>
            <MyTable :data="apiInterfaceList" :columns="columns" v-loading="loading">
                <template #method="{ row }">
                    {{ row.method || "-" }}
                </template>
                <template #req_uri="{ row }">
                    {{ row.req_uri }}
                </template>
                <template #backend_uri="{ row }">
                    {{ row.backend_uri || "-" }}
                </template>
                <template #auth="{ row }">
                    {{ row.auth || "-" }}
                </template>
                <template #mode="{ row }">
                    {{ row.mode || "-" }}
                </template>
                <template #status="{ row }">
                    <span class="status-item">
                        <span class="dot" :class="row.status === 1 ? 'dot-green' : 'dot-red'"></span>
                        {{ row.status === 1 ? "启用" : "禁用" }}
                    </span>
                </template>
                <template #publish="{ row }">
                    <span class="status-item">
                        <span class="dot" :class="getPublishDotClass(row.publish)"></span>
                        {{ getPublishText(row.publish) }}
                    </span>
                </template>
                <template #create_time="{ row }">
                    {{ formatDate(row.create_time) }}
                </template>
                <template #operate="{ row }">
                    <el-button link type="primary" v-if="row.publish !== 2" @click="handlePublish(row)">发布</el-button>
                    <el-button link type="primary" v-if="row.publish === 2" @click="handleOffline(row)">下线</el-button>
                    <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
                    <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
                </template>
            </MyTable>
            <Pagination :pageTotal="pageTotal" :pageSize="pageSize" @CurrentChange="onCurrentChange" @SizeChange="onSizeChange" />
        </el-card>
        <!-- 选择分组弹窗 -->
        <el-dialog :close-on-click-modal="false" draggable v-model="groupSelectVisible" title="选择 API 分组" width="420px" @close="resetGroupSelect">
            <el-select v-model="createGroupId" placeholder="请选择分组" style="width: 100%">
                <el-option v-for="item in groupList" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
            <div style="display: flex; justify-content: center; gap: 12px; margin-top: 20px">
                <el-button style="width: 50%" @click="groupSelectVisible = false">取消</el-button>
                <el-button type="primary" :disabled="!createGroupId" style="width: 50%" @click="confirmGroupSelect">确认</el-button>
            </div>
        </el-dialog>
        <!-- 新建/编辑弹窗 -->
        <el-dialog :close-on-click-modal="false" draggable v-model="dialogVisible" :title="dialogTitle" width="680px" @close="resetForm" destroy-on-close>
            <el-form ref="formRef" :model="formData" class="dialog-margin">
                <el-form-item label="所属分组">
                    <el-input :value="currentGroupName" disabled />
                </el-form-item>
                <el-row :gutter="20">
                    <el-col :span="24">
                        <el-form-item label="接口名称" prop="name">
                            <el-input v-model="formData.name" placeholder="请输入接口名称" clearable />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="请求方法" prop="method">
                            <el-select v-model="formData.method" style="width: 100%">
                                <el-option label="HEAD" value="HEAD"></el-option>
                                <el-option label="GET" value="GET"></el-option>
                                <el-option label="POST" value="POST"></el-option>
                                <el-option label="PUT" value="PUT"></el-option>
                                <el-option label="DELETE" value="DELETE"></el-option>
                                <el-option label="PATCH" value="PATCH"></el-option>
                                <el-option label="OPTIONS" value="OPTIONS"></el-option>
                                <el-option label="Any" value="Any"></el-option>
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="限流值QPS" prop="rate_limit">
                            <el-input-number v-model="formData.rate_limit" :min="0" style="width: 100%" />
                        </el-form-item>
                    </el-col>
                </el-row>

                <el-form-item label="请求URI" prop="req_uri">
                    <el-input v-model="formData.req_uri" placeholder="请输入请求URI" clearable />
                </el-form-item>

                <el-form-item label="后端URI" prop="backend_uri">
                    <el-input v-model="formData.backend_uri" placeholder="请输入后端URI或留空" clearable />
                </el-form-item>

                <el-form-item label="后端协议" prop="protocol">
                    <el-radio-group v-model="formData.protocol">
                        <el-radio border value="HTTP">HTTP</el-radio>
                        <el-radio border value="HTTPS">HTTPS</el-radio>
                    </el-radio-group>
                </el-form-item>

                <el-form-item label="认证方式" prop="auth">
                    <el-radio-group v-model="formData.auth">
                        <el-radio border value="UIAS">UIAS</el-radio>
                        <el-radio border value="TOKEN">TOKEN</el-radio>
                        <el-radio border value="NONE">NONE</el-radio>
                    </el-radio-group>
                </el-form-item>

                <el-form-item label="匹配模式" prop="mode">
                    <el-radio-group v-model="formData.mode">
                        <el-radio border value="PREFIX">前缀匹配</el-radio>
                        <el-radio border value="EXACT">精确匹配</el-radio>
                    </el-radio-group>
                </el-form-item>

                <el-form-item label="负载通道" prop="lc_id">
                    <el-select v-model="formData.lc_id" placeholder="请选择负载通道" style="width: 100%" clearable filterable>
                        <el-option v-for="item in lcList" :key="item.id" :label="item.name" :value="item.id">
                            <span style="float: left">{{ item.name }}</span>
                            <span style="float: right; color: var(--el-text-color-secondary); font-size: 13px">
                                {{ item.backend || "-" }}
                            </span>
                        </el-option>
                    </el-select>
                </el-form-item>
            </el-form>

            <template #footer>
                <div class="dialog-margin">
                    <el-button @click="dialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="submitForm" :loading="submitLoading">确定</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>
<script>
import { ElMessageBox } from "element-plus";
import { Refresh } from "@element-plus/icons-vue";
import MyTable from "../../components/MyTable/MyTable.vue";
import Pagination from "../../components/pagination/pagination.vue";
import { formatTime } from "../../utils/date.js";
import { withDelay, convertToLimitOffset } from "../../utils/common.js";
import { notify } from "../../utils/notify";
import { ListApiInterface, ApiLifecycle, ListApiGroup, ListLoadChannel, CreateApiInterface, DeleteApiInterface, UpdateApiInterface } from "../../api/apigw.js";
export default {
    name: "ApiInterfaceIndex",
    components: {
        MyTable,
        Pagination,
    },
    setup() {
        return {
            Refresh,
        };
    },
    data() {
        return {
            ALL_SCOPE_PLACEHOLDER_GID: "8591393e2e9f0000000040d37d6ddd02",
            apiInterfaceList: [],
            groupList: [],
            lcList: [],
            // 初始为空，待分组加载后设为第一个分组；用户可切到 "all" 查全量
            selectedGroupId: "",
            loading: true,
            page: 1,
            pageSize: 10,
            pageTotal: 0,
            // 分组选择弹窗
            groupSelectVisible: false,
            createGroupId: "",
            // 弹窗相关
            dialogVisible: false,
            dialogTitle: "新建接口",
            formRef: null,
            submitLoading: false,
            editRowId: "", // 编辑时当前行ID
            // 新建时选中的分组ID
            currentCreateGroupId: "",
            formData: {
                name: "",
                protocol: "",
                method: "",
                req_uri: "",
                backend_uri: "",
                auth: "",
                mode: "",
                lc_id: "",
                rate_limit: 0,
            },
            columns: [
                { label: "接口名称", prop: "name" },
                { label: "请求方法", slot: "method" },
                { label: "URI", slot: "req_uri" },
                { label: "认证方式", slot: "auth" },
                { label: "匹配模式", slot: "mode" },
                { label: "状态", slot: "status" },
                { label: "发布状态", slot: "publish" },
                { label: "创建时间", slot: "create_time" },
                { label: "操作", slot: "operate" },
            ],
        };
    },
    computed: {
        // 当前新建/编辑弹窗显示的分组名称
        currentGroupName() {
            if (this.editRowId) {
                // 编辑时优先用行数据里的分组
                const row = this.apiInterfaceList.find((r) => r.id === this.editRowId);
                if (row && row.group_id) {
                    const g = this.groupList.find((item) => item.id === row.group_id);
                    return g ? g.name : row.group_id;
                }
                return "-";
            }
            // 新建时用选中的分组
            if (this.currentCreateGroupId) {
                const g = this.groupList.find((item) => item.id === this.currentCreateGroupId);
                return g ? g.name : this.currentCreateGroupId;
            }
            return "-";
        },
    },
    methods: {
        async LoadGroupOptions() {
            try {
                const res = await ListApiGroup(convertToLimitOffset(1, 100));
                this.groupList = res.payload.items || [];
            } catch {
                this.groupList = [];
            } finally {
                // 默认选第一个分组；无分组则回退到 all
                if (!this.selectedGroupId) {
                    this.selectedGroupId = this.groupList.length > 0 ? this.groupList[0].id : "all";
                }
                this.loading = false;
                this.LoadInterfaceList(this.pageSize, this.page);
            }
        },
        async LoadLcOptions() {
            try {
                const res = await ListLoadChannel(convertToLimitOffset(1, 100));
                const allItems = res.payload.items || [];
                this.lcList = allItems.filter((item) => item.status === 1);
            } catch {
                this.lcList = [];
            }
        },
        async LoadInterfaceList(pageSize, page) {
            this.loading = true;
            let params = convertToLimitOffset(page, pageSize);
            let groupId = this.selectedGroupId;
            // 空或 all 都走全量
            if (!groupId || groupId === "all") {
                groupId = this.ALL_SCOPE_PLACEHOLDER_GID;
                params = { ...params, scope: "all" };
            }
            try {
                const res = await withDelay(() => ListApiInterface(groupId, params));
                this.apiInterfaceList = res.payload.items || [];
                this.pageTotal = res.payload.page_info.total;
            } catch {
                this.apiInterfaceList = [];
                this.pageTotal = 0;
            } finally {
                this.loading = false;
            }
        },
        handleGroupChange() {
            this.page = 1;
            this.LoadInterfaceList(this.pageSize, this.page);
        },
        formatDate(time) {
            if (!time) return "-";
            return formatTime(time);
        },
        getPublishText(val) {
            const map = {
                0: "未发布",
                1: "测试中",
                2: "已发布",
                3: "已下线",
            };
            return map[val] || "-";
        },
        getPublishDotClass(val) {
            const map = {
                0: "dot-gray",
                1: "dot-orange",
                2: "dot-green",
                3: "dot-red",
            };
            return map[val] || "dot-gray";
        },
        onSelectInterface(iid) {
            this.$router.push({ path: `/apigw/interface/${iid}` });
        },
        onRefresh() {
            this.LoadInterfaceList(this.pageSize, this.page);
        },
        onCurrentChange(page) {
            this.page = page;
            this.LoadInterfaceList(this.pageSize, page);
        },
        onSizeChange(pageSize) {
            this.pageSize = pageSize;
            this.page = 1;
            this.LoadInterfaceList(pageSize, 1);
        },
        handlePublish(row) {
            ElMessageBox.confirm("确认要发布该接口吗？", "提示", {
                confirmButtonText: "确定",
                cancelButtonText: "取消",
                type: "warning",
            })
                .then(async () => {
                    const paths = { groupId: row.group_id, id: row.id };
                    const data = { publish: 2 };
                    try {
                        await ApiLifecycle(paths, data);
                        notify.success({ title: "发布成功" });
                        this.onRefresh();
                    } catch (err) {
                        notify.error({ title: "发布失败", message: err?.data || err, duration: 5000 });
                    }
                })
                .catch(() => {});
        },
        handleOffline(row) {
            ElMessageBox.confirm("确认要下线该接口吗？", "提示", {
                confirmButtonText: "确定",
                cancelButtonText: "取消",
                type: "warning",
            })
                .then(async () => {
                    const paths = { groupId: row.group_id, id: row.id };
                    const data = { publish: 3 };
                    try {
                        await ApiLifecycle(paths, data);
                        notify.success({ title: "下线成功" });
                        this.onRefresh();
                    } catch (err) {
                        notify.error({ title: "下线失败", message: err?.data || err });
                    }
                })
                .catch(() => {});
        },
        batchPublish() {
            notify.info({ title: "批量发布待实现" });
        },
        batchOffline() {
            notify.info({ title: "批量下线待实现" });
        },
        // ========== 新建：先选分组 ==========
        openGroupSelectDialog() {
            this.createGroupId = "";
            this.groupSelectVisible = true;
        },
        resetGroupSelect() {
            this.createGroupId = "";
        },
        confirmGroupSelect() {
            if (!this.createGroupId) return;
            this.currentCreateGroupId = this.createGroupId;
            this.groupSelectVisible = false;
            // 进入新建接口弹窗
            this.openCreateDialog();
        },
        openCreateDialog() {
            this.dialogTitle = "新建接口";
            this.editRowId = "";
            this.resetForm();
            this.dialogVisible = true;
        },
        openEditDialog(row) {
            this.dialogTitle = "编辑接口";
            this.editRowId = row.id;
            this.formData = {
                name: row.name,
                protocol: row.protocol,
                method: row.method,
                req_uri: row.req_uri,
                backend_uri: row.backend_uri,
                auth: row.auth,
                mode: row.mode,
                lc_id: row.lc_id,
                rate_limit: row.rate_limit ?? 0,
            };
            this.dialogVisible = true;
        },
        resetForm() {
            this.formData = {
                name: "",
                protocol: "",
                method: "",
                req_uri: "",
                backend_uri: "",
                auth: "",
                mode: "",
                lc_id: "",
                rate_limit: 0,
            };
            this.formRef?.clearValidate();
        },
        async submitForm() {
            this.submitLoading = true;
            try {
                if (!this.editRowId) {
                    // 新建时使用选中的分组ID
                    await CreateApiInterface(this.currentCreateGroupId, this.formData);
                    notify.success({ title: "新建成功" });
                } else {
                    await UpdateApiInterface(this.editRowId, this.formData);
                    notify.success({ title: "编辑成功" });
                }
                this.dialogVisible = false;
                this.onRefresh();
            } catch (err) {
                notify.error({ title: "操作失败", message: err?.message || err });
            } finally {
                this.submitLoading = false;
            }
        },
        handleDelete(row) {
            ElMessageBox.confirm(`确认删除接口「${row.name}」？删除后无法恢复`, "警告", {
                type: "error",
            })
                .then(async () => {
                    try {
                        await DeleteApiInterface(row.id);
                        notify.success({ title: "删除成功" });
                        this.onRefresh();
                    } catch (err) {
                        notify.error({ title: "删除失败", message: err?.message || "" });
                    }
                })
                .catch(() => {});
        },
    },
    created() {
        this.LoadGroupOptions();
        this.LoadLcOptions();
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
.dot-orange {
    background-color: #ff7d00;
}
.dot-gray {
    background-color: #86909c;
}
.dialog-margin {
    padding: 0 30px;
}
</style>
