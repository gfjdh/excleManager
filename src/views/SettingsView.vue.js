"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
var vue_1 = require("vue");
var config_1 = require("@/stores/config");
var element_plus_1 = require("element-plus");
var configStore = (0, config_1.useConfigStore)();
var form = (0, vue_1.ref)({
    apiKey: '',
    baseUrl: '',
    model: ''
});
(0, vue_1.onMounted)(function () {
    form.value.apiKey = configStore.apiKey;
    form.value.baseUrl = configStore.baseUrl;
    form.value.model = configStore.model;
});
var save = function () {
    configStore.saveConfig(form.value.apiKey, form.value.baseUrl, form.value.model);
    element_plus_1.ElMessage.success('设置已保存');
};
var __VLS_ctx = __assign(__assign({}, {}), {});
var __VLS_components;
var __VLS_intrinsics;
var __VLS_directives;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ class: "settings-view" }));
/** @type {__VLS_StyleScopedClasses['settings-view']} */ ;
var __VLS_0;
/** @ts-ignore @type {typeof __VLS_components.elCard | typeof __VLS_components.ElCard | typeof __VLS_components.elCard | typeof __VLS_components.ElCard} */
elCard;
// @ts-ignore
var __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new __VLS_0({
    header: "AI 模型配置",
}));
var __VLS_2 = __VLS_1.apply(void 0, __spreadArray([{
        header: "AI 模型配置",
    }], __VLS_functionalComponentArgsRest(__VLS_1), false));
var __VLS_5 = __VLS_3.slots.default;
var __VLS_6;
/** @ts-ignore @type {typeof __VLS_components.elForm | typeof __VLS_components.ElForm | typeof __VLS_components.elForm | typeof __VLS_components.ElForm} */
elForm;
// @ts-ignore
var __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new __VLS_6({
    labelPosition: "top",
}));
var __VLS_8 = __VLS_7.apply(void 0, __spreadArray([{
        labelPosition: "top",
    }], __VLS_functionalComponentArgsRest(__VLS_7), false));
var __VLS_11 = __VLS_9.slots.default;
var __VLS_12;
/** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
elFormItem;
// @ts-ignore
var __VLS_13 = __VLS_asFunctionalComponent1(__VLS_12, new __VLS_12({
    label: "API Key",
}));
var __VLS_14 = __VLS_13.apply(void 0, __spreadArray([{
        label: "API Key",
    }], __VLS_functionalComponentArgsRest(__VLS_13), false));
var __VLS_17 = __VLS_15.slots.default;
var __VLS_18;
/** @ts-ignore @type {typeof __VLS_components.elInput | typeof __VLS_components.ElInput} */
elInput;
// @ts-ignore
var __VLS_19 = __VLS_asFunctionalComponent1(__VLS_18, new __VLS_18({
    modelValue: (__VLS_ctx.form.apiKey),
    type: "password",
    showPassword: true,
    placeholder: "sk-...",
}));
var __VLS_20 = __VLS_19.apply(void 0, __spreadArray([{
        modelValue: (__VLS_ctx.form.apiKey),
        type: "password",
        showPassword: true,
        placeholder: "sk-...",
    }], __VLS_functionalComponentArgsRest(__VLS_19), false));
// @ts-ignore
[form,];
var __VLS_15;
var __VLS_23;
/** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
elFormItem;
// @ts-ignore
var __VLS_24 = __VLS_asFunctionalComponent1(__VLS_23, new __VLS_23({
    label: "Base URL",
}));
var __VLS_25 = __VLS_24.apply(void 0, __spreadArray([{
        label: "Base URL",
    }], __VLS_functionalComponentArgsRest(__VLS_24), false));
var __VLS_28 = __VLS_26.slots.default;
var __VLS_29;
/** @ts-ignore @type {typeof __VLS_components.elInput | typeof __VLS_components.ElInput} */
elInput;
// @ts-ignore
var __VLS_30 = __VLS_asFunctionalComponent1(__VLS_29, new __VLS_29({
    modelValue: (__VLS_ctx.form.baseUrl),
    placeholder: "https://api.openai.com/v1",
}));
var __VLS_31 = __VLS_30.apply(void 0, __spreadArray([{
        modelValue: (__VLS_ctx.form.baseUrl),
        placeholder: "https://api.openai.com/v1",
    }], __VLS_functionalComponentArgsRest(__VLS_30), false));
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ class: "help-text" }));
/** @type {__VLS_StyleScopedClasses['help-text']} */ ;
// @ts-ignore
[form,];
var __VLS_26;
var __VLS_34;
/** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
elFormItem;
// @ts-ignore
var __VLS_35 = __VLS_asFunctionalComponent1(__VLS_34, new __VLS_34({
    label: "Model",
}));
var __VLS_36 = __VLS_35.apply(void 0, __spreadArray([{
        label: "Model",
    }], __VLS_functionalComponentArgsRest(__VLS_35), false));
var __VLS_39 = __VLS_37.slots.default;
var __VLS_40;
/** @ts-ignore @type {typeof __VLS_components.elInput | typeof __VLS_components.ElInput} */
elInput;
// @ts-ignore
var __VLS_41 = __VLS_asFunctionalComponent1(__VLS_40, new __VLS_40({
    modelValue: (__VLS_ctx.form.model),
    placeholder: "gpt-3.5-turbo",
}));
var __VLS_42 = __VLS_41.apply(void 0, __spreadArray([{
        modelValue: (__VLS_ctx.form.model),
        placeholder: "gpt-3.5-turbo",
    }], __VLS_functionalComponentArgsRest(__VLS_41), false));
// @ts-ignore
[form,];
var __VLS_37;
var __VLS_45;
/** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
elFormItem;
// @ts-ignore
var __VLS_46 = __VLS_asFunctionalComponent1(__VLS_45, new __VLS_45({}));
var __VLS_47 = __VLS_46.apply(void 0, __spreadArray([{}], __VLS_functionalComponentArgsRest(__VLS_46), false));
var __VLS_50 = __VLS_48.slots.default;
var __VLS_51;
/** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
elButton;
// @ts-ignore
var __VLS_52 = __VLS_asFunctionalComponent1(__VLS_51, new __VLS_51(__assign({ 'onClick': {} }, { type: "primary" })));
var __VLS_53 = __VLS_52.apply(void 0, __spreadArray([__assign({ 'onClick': {} }, { type: "primary" })], __VLS_functionalComponentArgsRest(__VLS_52), false));
var __VLS_56;
var __VLS_57 = ({ click: {} },
    { onClick: (__VLS_ctx.save) });
var __VLS_58 = __VLS_54.slots.default;
// @ts-ignore
[save,];
var __VLS_54;
var __VLS_55;
// @ts-ignore
[];
var __VLS_48;
// @ts-ignore
[];
var __VLS_9;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ class: "note" }));
/** @type {__VLS_StyleScopedClasses['note']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
// @ts-ignore
[];
var __VLS_3;
// @ts-ignore
[];
var __VLS_export = (await Promise.resolve().then(function () { return require('vue'); })).defineComponent({});
exports.default = {};
