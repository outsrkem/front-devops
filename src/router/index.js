import { createRouter, createWebHashHistory } from "vue-router";

const routes = [
    {
        path: "/",
        component: () => import("../views/layout/index.vue"),
        meta: { title: "SRE运维" },
        children: [
            { meta: { title: "SRE运维", am: "/" }, path: "", name: "home", component: () => import("../views/home/index.vue") },
            {
                meta: { title: "SRE运维 - 服务管理", am: "/service" },
                path: "/service",
                name: "service",
                component: () => import("../views/service/service.vue"),
            },
            {
                meta: { title: "SRE运维 - 服务管理", am: "/service" },
                path: "/service/:sid/settings",
                name: "Settings",
                component: () => import("../views/service/settings.vue"),
            },
            {
                meta: { title: "SRE运维 - Api分组", am: "/apigw/group" },
                path: "/apigw/group",
                name: "ApiGroup",
                component: () => import("../views/apigw/group.vue"),
            },
            {
                meta: { title: "SRE运维 - 分组详情", am: "/apigw/group" },
                path: "/apigw/group/:id",
                name: "ApiGroupDetail",
                component: () => import("../views/apigw/groupDetail.vue"),
            },
            {
                meta: { title: "SRE运维 - 负载通道", am: "/apigw/channel" },
                path: "/apigw/channel",
                name: "LoadChannel",
                component: () => import("../views/apigw/channel.vue"),
            },
            {
                meta: { title: "SRE运维 - 通道证书", am: "/apigw/cert" },
                path: "/apigw/cert",
                name: "LcCert",
                component: () => import("../views/apigw/lcCaCert.vue"),
            },
            {
                meta: { title: "SRE运维 - API管理", am: "/apigw/apis" },
                path: "/apigw/apis",
                name: "ApiInterface",
                component: () => import("../views/apigw/apiInterface.vue"),
            },
        ],
    },
    { meta: { title: "404 页面未找到" }, path: "/:pathMatch(.*)*", component: () => import("../views/404/index.vue") },
];

const router = createRouter({
    history: createWebHashHistory("/devops/"),
    routes,
});

router.beforeEach((to, from, next) => {
    if (to.meta && to.meta.title) {
        document.title = to.meta.title;
    }
    next();
});

export default router;
