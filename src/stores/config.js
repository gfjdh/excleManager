"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useConfigStore = void 0;
var pinia_1 = require("pinia");
var vue_1 = require("vue");
exports.useConfigStore = (0, pinia_1.defineStore)('config', function () {
    var apiKey = (0, vue_1.ref)(localStorage.getItem('ai_api_key') || '');
    var baseUrl = (0, vue_1.ref)(localStorage.getItem('ai_base_url') || 'https://api.openai.com/v1');
    var model = (0, vue_1.ref)(localStorage.getItem('ai_model') || 'gpt-3.5-turbo');
    function saveConfig(newKey, newUrl, newModel) {
        apiKey.value = newKey;
        baseUrl.value = newUrl;
        model.value = newModel;
        localStorage.setItem('ai_api_key', newKey);
        localStorage.setItem('ai_base_url', newUrl);
        localStorage.setItem('ai_model', newModel);
    }
    return { apiKey: apiKey, baseUrl: baseUrl, model: model, saveConfig: saveConfig };
});
