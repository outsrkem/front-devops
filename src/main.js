// src/main.js
import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import EventBusPlugin from "./utils/event-bus.js";
import "element-plus/dist/index.css";
import vueCookies from "vue-cookies";

import "./styles/index.less";

const app = createApp(App);

app.use(router);
app.use(vueCookies);
app.use(EventBusPlugin);
app.mount("#app");
