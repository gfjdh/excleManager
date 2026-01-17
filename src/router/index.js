"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var vue_router_1 = require("vue-router");
var ImportView_vue_1 = require("../views/ImportView.vue");
var ChatView_vue_1 = require("../views/ChatView.vue");
var SettingsView_vue_1 = require("../views/SettingsView.vue");
var router = (0, vue_router_1.createRouter)({
    history: (0, vue_router_1.createWebHistory)(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            redirect: '/import'
        },
        {
            path: '/import',
            name: 'import',
            component: ImportView_vue_1.default
        },
        {
            path: '/chat',
            name: 'chat',
            component: ChatView_vue_1.default
        },
        {
            path: '/settings',
            name: 'settings',
            component: SettingsView_vue_1.default
        }
    ]
});
exports.default = router;
