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
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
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
var db_1 = require("@/services/db");
var ai_1 = require("@/services/ai");
var element_plus_1 = require("element-plus");
var db = db_1.DBService.getInstance();
var messages = (0, vue_1.ref)([]);
var userInput = (0, vue_1.ref)('');
var searchResults = (0, vue_1.ref)([]);
var searchLogs = (0, vue_1.ref)([]);
var loading = (0, vue_1.ref)(false);
var isListening = (0, vue_1.ref)(false);
var recognition = null;
(0, vue_1.onMounted)(function () { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, db.init()];
            case 1:
                _a.sent();
                initSpeechRecognition();
                return [2 /*return*/];
        }
    });
}); });
var addLog = function (msg) {
    var time = new Date().toLocaleTimeString();
    searchLogs.value.push("[".concat(time, "] ").concat(msg));
};
var initSpeechRecognition = function () {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.lang = 'zh-CN';
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.onresult = function (event) {
            var transcript = event.results[0][0].transcript;
            userInput.value = transcript;
            isListening.value = false;
        };
        recognition.onerror = function () {
            isListening.value = false;
            element_plus_1.ElMessage.error('语音识别出错');
        };
        recognition.onend = function () {
            isListening.value = false;
        };
    }
};
var toggleSpeech = function () {
    if (!recognition) {
        element_plus_1.ElMessage.warning('您的浏览器不支持语音识别');
        return;
    }
    if (isListening.value) {
        recognition.stop();
    }
    else {
        isListening.value = true;
        recognition.start();
    }
};
var sendMessage = function () { return __awaiter(void 0, void 0, void 0, function () {
    var text, tables, schemaList, _i, tables_1, table, info, columns, schemaContext, planPrompt, planResp, queryPlans, jsonStr, allResults, _loop_1, _a, queryPlans_1, plan, summaryData, summaryPrompt, lastMsgIndex_1, e_1;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                text = userInput.value.trim();
                if (!text)
                    return [2 /*return*/];
                messages.value.push({ role: 'user', content: text });
                userInput.value = '';
                loading.value = true;
                searchResults.value = []; // Clear previous results
                searchLogs.value = []; // Clear previous logs
                addLog("\u5F00\u59CB\u5904\u7406\u7528\u6237\u8BF7\u6C42: \"".concat(text, "\""));
                _b.label = 1;
            case 1:
                _b.trys.push([1, 4, 5, 6]);
                tables = db.getTables();
                schemaList = [];
                for (_i = 0, tables_1 = tables; _i < tables_1.length; _i++) {
                    table = tables_1[_i];
                    info = db.getTableInfo(table);
                    columns = info[0].values.map(function (v) { return v[1]; });
                    schemaList.push("Table: ".concat(table, ", Columns: [").concat(columns.join(', '), "]"));
                }
                schemaContext = schemaList.join('\n');
                addLog("\u83B7\u53D6\u8868\u7ED3\u6784\u5B8C\u6210\uFF0C\u5171 ".concat(tables.length, " \u5F20\u8868"));
                planPrompt = "\n      \u7528\u6237\u8F93\u5165: \"".concat(text, "\"\n      \n      \u6570\u636E\u5E93\u8868\u7ED3\u6784:\n      ").concat(schemaContext, "\n      \n      \u8BF7\u6839\u636E\u7528\u6237\u8F93\u5165\u548C\u8868\u7ED3\u6784\uFF0C\u751F\u6210\u67E5\u8BE2\u8BA1\u5212\u3002\n      \u8FD4\u56DE\u683C\u5F0F\u5FC5\u987B\u662F JSON \u6570\u7EC4\uFF0C\u5305\u542B\u4EE5\u4E0B\u5B57\u6BB5\uFF1A\n      - tableName: \u9700\u8981\u67E5\u8BE2\u7684\u8868\u540D\n      - conditions: \u67E5\u8BE2\u6761\u4EF6\u6570\u7EC4\uFF0C\u6BCF\u4E2A\u6761\u4EF6\u5305\u542B:\n        - column: \u5B57\u6BB5\u540D\n        - value: \u67E5\u8BE2\u503C\n        - operator: \u64CD\u4F5C\u7B26 (LIKE, =, >, <, >=, <=, !=)\uFF0C\u9ED8\u8BA4\u4E3A LIKE\n      \n      \u793A\u4F8B:\n      [\n        {\n          \"tableName\": \"Student\",\n          \"conditions\": [\n             { \"column\": \"Name\", \"value\": \"\u5F20\u4E09\", \"operator\": \"LIKE\" },\n             { \"column\": \"Age\", \"value\": \"20\", \"operator\": \">\" }\n          ]\n        }\n      ]\n      \n      \u6CE8\u610F:\n      1. \u5982\u679C\u7528\u6237\u610F\u56FE\u662F\u67E5\u8BE2\u5168\u90E8\uFF0Cconditions \u4E3A\u7A7A\u6570\u7EC4\u3002\n      2. \u8FD9\u662F\u4E00\u4E2A SQLite \u6570\u636E\u5E93\u3002\n      3. value \u4E0D\u8981\u5305\u542B % \u7B26\u53F7\uFF0C\u6211\u4F1A\u81EA\u52A8\u5904\u7406\u6A21\u7CCA\u67E5\u8BE2\u3002\n      4. \u53EA\u8FD4\u56DE JSON \u6570\u7EC4\uFF0C\u4E0D\u8981 markdown\u3002\n      5. \u4E0D\u8981\u8F93\u51FA```json \u548C ```\u4EE5\u514D\u89E3\u6790\u9519\u8BEF\u3002\n    ");
                addLog('正在请求AI生成查询计划...');
                return [4 /*yield*/, ai_1.AIService.chat([
                        { role: 'system', content: '你是数据库查询专家。仅返回 JSON。' },
                        { role: 'user', content: planPrompt }
                    ])];
            case 2:
                planResp = _b.sent();
                queryPlans = [];
                try {
                    jsonStr = (planResp === null || planResp === void 0 ? void 0 : planResp.replace(/```json|```/g, '').trim()) || '[]';
                    queryPlans = JSON.parse(jsonStr);
                }
                catch (e) {
                    console.warn("Parse plan failed", e);
                    addLog('解析查询计划失败');
                }
                addLog("AI\u8BA1\u5212: ".concat(JSON.stringify(queryPlans)));
                allResults = [];
                if (queryPlans.length === 0) {
                    addLog('未生成有效查询计划');
                }
                _loop_1 = function (plan) {
                    var tableName = plan.tableName, conditions = plan.conditions;
                    // Double check table exists
                    if (!tables.includes(tableName)) {
                        addLog("\u8868 ".concat(tableName, " \u4E0D\u5B58\u5728\uFF0C\u8DF3\u8FC7"));
                        return "continue";
                    }
                    var sql = "SELECT * FROM \"".concat(tableName, "\"");
                    if (conditions && conditions.length > 0) {
                        var whereClause = conditions.map(function (c) {
                            var op = c.operator || 'LIKE';
                            var val = op.toUpperCase() === 'LIKE' ? "%".concat(c.value, "%") : c.value;
                            return "\"".concat(c.column, "\" ").concat(op, " '").concat(val, "'");
                        }).join(' AND ');
                        sql += " WHERE ".concat(whereClause);
                    }
                    else {
                        sql += " LIMIT 100";
                    }
                    addLog("[".concat(tableName, "] SQL: ").concat(sql));
                    try {
                        var res = db.exec(sql);
                        if (res.length > 0 && res[0].values.length > 0) {
                            var resultCols_1 = res[0].columns;
                            var rows = res[0].values.map(function (v) {
                                var row = {};
                                resultCols_1.forEach(function (c, i) { return row[c] = v[i]; });
                                return row;
                            });
                            addLog("[".concat(tableName, "] \u547D\u4E2D ").concat(rows.length, " \u6761\u8BB0\u5F55"));
                            allResults.push({ tableName: tableName, rows: rows });
                        }
                        else {
                            addLog("[".concat(tableName, "] \u672A\u627E\u5230\u5339\u914D\u8BB0\u5F55"));
                        }
                    }
                    catch (e) {
                        addLog("[".concat(tableName, "] \u67E5\u8BE2\u51FA\u9519: ").concat(e.message));
                    }
                };
                for (_a = 0, queryPlans_1 = queryPlans; _a < queryPlans_1.length; _a++) {
                    plan = queryPlans_1[_a];
                    _loop_1(plan);
                }
                searchResults.value = allResults;
                addLog("\u67E5\u8BE2\u5B8C\u6210\uFF0C\u5171\u627E\u5230 ".concat(allResults.reduce(function (acc, curr) { return acc + curr.rows.length; }, 0), " \u6761\u76F8\u5173\u8BB0\u5F55"));
                summaryData = allResults.map(function (r) { return ({
                    table: r.tableName,
                    totalRows: r.rows.length,
                    data: r.rows.slice(0, 10), // Limit context
                    note: r.rows.length > 10 ? "\u5DF2\u7701\u7565\u540E\u7EED\u7ED3\u679C\uFF0C\u4EC5\u663E\u793A\u524D10\u6761\uFF0C\u5171".concat(r.rows.length, "\u6761") : '显示所有结果'
                }); });
                summaryPrompt = "\n      \u7528\u6237\u95EE\u9898: \"".concat(text, "\"\n      \n      \u6570\u636E\u5E93\u67E5\u8BE2\u7ED3\u679C (JSON):\n      ").concat(JSON.stringify(summaryData), "\n      \n      \u8BF7\u7ED3\u5408\u67E5\u8BE2\u7ED3\u679C\u56DE\u7B54\u7528\u6237\u95EE\u9898\u3002\u6570\u636E\u4E2D\u5305\u542B\u6BCF\u4E2A\u8868\u67E5\u5230\u7684\u603B\u884C\u6570(totalRows)\u548C\u524D10\u884C\u8BE6\u7EC6\u7ED3\u679C(data)\u3002\u5982\u679C\u4E0D\u6B6210\u884C\uFF0C\u4F1A\u63D0\u793A\u6709\u7701\u7565\u7684\u6570\u636E\u3002\u5982\u679C\u7ED3\u679C\u4E3A\u7A7A\uFF0C\u8BF7\u8BF4\u660E\u6CA1\u6709\u627E\u5230\u76F8\u5173\u4FE1\u606F\u3002\n    ");
                messages.value.push({ role: 'assistant', content: '' });
                lastMsgIndex_1 = messages.value.length - 1;
                return [4 /*yield*/, ai_1.AIService.chatStream([
                        { role: 'system', content: '你是一个智能数据助手。请根据提供的数据库查询结果回答用户问题。' },
                        { role: 'user', content: summaryPrompt }
                    ], function (chunk) {
                        messages.value[lastMsgIndex_1].content += chunk;
                        scrollToBottom();
                    })];
            case 3:
                _b.sent();
                return [3 /*break*/, 6];
            case 4:
                e_1 = _b.sent();
                element_plus_1.ElMessage.error(e_1.message);
                messages.value.push({ role: 'assistant', content: '发生错误: ' + e_1.message });
                return [3 /*break*/, 6];
            case 5:
                loading.value = false;
                scrollToBottom();
                return [7 /*endfinally*/];
            case 6: return [2 /*return*/];
        }
    });
}); };
var scrollToBottom = function () {
    (0, vue_1.nextTick)(function () {
        var container = document.querySelector('.chat-messages');
        if (container)
            container.scrollTop = container.scrollHeight;
    });
};
var __VLS_ctx = __assign(__assign({}, {}), {});
var __VLS_components;
var __VLS_intrinsics;
var __VLS_directives;
/** @type {__VLS_StyleScopedClasses['chat-card']} */ ;
/** @type {__VLS_StyleScopedClasses['result-card']} */ ;
/** @type {__VLS_StyleScopedClasses['el-card__body']} */ ;
/** @type {__VLS_StyleScopedClasses['log-item']} */ ;
/** @type {__VLS_StyleScopedClasses['message']} */ ;
/** @type {__VLS_StyleScopedClasses['message']} */ ;
/** @type {__VLS_StyleScopedClasses['message']} */ ;
/** @type {__VLS_StyleScopedClasses['user']} */ ;
/** @type {__VLS_StyleScopedClasses['msg-content']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ class: "chat-view" }));
/** @type {__VLS_StyleScopedClasses['chat-view']} */ ;
var __VLS_0;
/** @ts-ignore @type {typeof __VLS_components.elRow | typeof __VLS_components.ElRow | typeof __VLS_components.elRow | typeof __VLS_components.ElRow} */
elRow;
// @ts-ignore
var __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new __VLS_0(__assign({ gutter: (20) }, { style: {} })));
var __VLS_2 = __VLS_1.apply(void 0, __spreadArray([__assign({ gutter: (20) }, { style: {} })], __VLS_functionalComponentArgsRest(__VLS_1), false));
var __VLS_5 = __VLS_3.slots.default;
var __VLS_6;
/** @ts-ignore @type {typeof __VLS_components.elCol | typeof __VLS_components.ElCol | typeof __VLS_components.elCol | typeof __VLS_components.ElCol} */
elCol;
// @ts-ignore
var __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new __VLS_6(__assign({ span: (12) }, { class: "left-panel" })));
var __VLS_8 = __VLS_7.apply(void 0, __spreadArray([__assign({ span: (12) }, { class: "left-panel" })], __VLS_functionalComponentArgsRest(__VLS_7), false));
/** @type {__VLS_StyleScopedClasses['left-panel']} */ ;
var __VLS_11 = __VLS_9.slots.default;
var __VLS_12;
/** @ts-ignore @type {typeof __VLS_components.elCard | typeof __VLS_components.ElCard | typeof __VLS_components.elCard | typeof __VLS_components.ElCard} */
elCard;
// @ts-ignore
var __VLS_13 = __VLS_asFunctionalComponent1(__VLS_12, new __VLS_12(__assign({ class: "result-card" }, { shadow: "never" })));
var __VLS_14 = __VLS_13.apply(void 0, __spreadArray([__assign({ class: "result-card" }, { shadow: "never" })], __VLS_functionalComponentArgsRest(__VLS_13), false));
/** @type {__VLS_StyleScopedClasses['result-card']} */ ;
var __VLS_17 = __VLS_15.slots.default;
{
    var __VLS_18 = __VLS_15.slots.header;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ class: "card-header" }));
    /** @type {__VLS_StyleScopedClasses['card-header']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
}
if (__VLS_ctx.searchLogs.length > 0) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ class: "logs-container" }));
    /** @type {__VLS_StyleScopedClasses['logs-container']} */ ;
    for (var _i = 0, _a = __VLS_vFor((__VLS_ctx.searchLogs)); _i < _a.length; _i++) {
        var _b = _a[_i], log = _b[0], index = _b[1];
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ key: (index) }, { class: "log-item" }));
        /** @type {__VLS_StyleScopedClasses['log-item']} */ ;
        (log);
        // @ts-ignore
        [searchLogs, searchLogs,];
    }
}
if (__VLS_ctx.searchResults.length > 0) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ class: "results-container" }));
    /** @type {__VLS_StyleScopedClasses['results-container']} */ ;
    for (var _c = 0, _d = __VLS_vFor((__VLS_ctx.searchResults)); _c < _d.length; _c++) {
        var res = _d[_c][0];
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ key: (res.tableName) }, { class: "table-result" }));
        /** @type {__VLS_StyleScopedClasses['table-result']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.h4, __VLS_intrinsics.h4)({});
        (res.tableName);
        (res.rows.length);
        var __VLS_19 = void 0;
        /** @ts-ignore @type {typeof __VLS_components.elTable | typeof __VLS_components.ElTable | typeof __VLS_components.elTable | typeof __VLS_components.ElTable} */
        elTable;
        // @ts-ignore
        var __VLS_20 = __VLS_asFunctionalComponent1(__VLS_19, new __VLS_19({
            data: (res.rows),
            border: true,
            size: "small",
            maxHeight: "300",
        }));
        var __VLS_21 = __VLS_20.apply(void 0, __spreadArray([{
                data: (res.rows),
                border: true,
                size: "small",
                maxHeight: "300",
            }], __VLS_functionalComponentArgsRest(__VLS_20), false));
        var __VLS_24 = __VLS_22.slots.default;
        for (var _e = 0, _f = __VLS_vFor((Object.keys(res.rows[0]))); _e < _f.length; _e++) {
            var col = _f[_e][0];
            var __VLS_25 = void 0;
            /** @ts-ignore @type {typeof __VLS_components.elTableColumn | typeof __VLS_components.ElTableColumn} */
            elTableColumn;
            // @ts-ignore
            var __VLS_26 = __VLS_asFunctionalComponent1(__VLS_25, new __VLS_25({
                key: (col),
                prop: (col),
                label: (col),
                showOverflowTooltip: true,
            }));
            var __VLS_27 = __VLS_26.apply(void 0, __spreadArray([{
                    key: (col),
                    prop: (col),
                    label: (col),
                    showOverflowTooltip: true,
                }], __VLS_functionalComponentArgsRest(__VLS_26), false));
            // @ts-ignore
            [searchResults, searchResults,];
        }
        // @ts-ignore
        [];
        var __VLS_22;
        // @ts-ignore
        [];
    }
}
if (__VLS_ctx.searchResults.length === 0 && __VLS_ctx.searchLogs.length === 0) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ class: "empty-state" }));
    /** @type {__VLS_StyleScopedClasses['empty-state']} */ ;
}
// @ts-ignore
[searchLogs, searchResults,];
var __VLS_15;
// @ts-ignore
[];
var __VLS_9;
var __VLS_30;
/** @ts-ignore @type {typeof __VLS_components.elCol | typeof __VLS_components.ElCol | typeof __VLS_components.elCol | typeof __VLS_components.ElCol} */
elCol;
// @ts-ignore
var __VLS_31 = __VLS_asFunctionalComponent1(__VLS_30, new __VLS_30(__assign({ span: (12) }, { class: "right-panel" })));
var __VLS_32 = __VLS_31.apply(void 0, __spreadArray([__assign({ span: (12) }, { class: "right-panel" })], __VLS_functionalComponentArgsRest(__VLS_31), false));
/** @type {__VLS_StyleScopedClasses['right-panel']} */ ;
var __VLS_35 = __VLS_33.slots.default;
var __VLS_36;
/** @ts-ignore @type {typeof __VLS_components.elCard | typeof __VLS_components.ElCard | typeof __VLS_components.elCard | typeof __VLS_components.ElCard} */
elCard;
// @ts-ignore
var __VLS_37 = __VLS_asFunctionalComponent1(__VLS_36, new __VLS_36(__assign({ class: "chat-card" }, { shadow: "never" })));
var __VLS_38 = __VLS_37.apply(void 0, __spreadArray([__assign({ class: "chat-card" }, { shadow: "never" })], __VLS_functionalComponentArgsRest(__VLS_37), false));
/** @type {__VLS_StyleScopedClasses['chat-card']} */ ;
var __VLS_41 = __VLS_39.slots.default;
{
    var __VLS_42 = __VLS_39.slots.header;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ class: "card-header" }));
    /** @type {__VLS_StyleScopedClasses['card-header']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    // @ts-ignore
    [];
}
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ class: "chat-content" }));
/** @type {__VLS_StyleScopedClasses['chat-content']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ class: "chat-messages" }));
/** @type {__VLS_StyleScopedClasses['chat-messages']} */ ;
for (var _g = 0, _h = __VLS_vFor((__VLS_ctx.messages)); _g < _h.length; _g++) {
    var _j = _h[_g], msg = _j[0], index = _j[1];
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ key: (index) }, { class: (['message', msg.role]) }));
    /** @type {__VLS_StyleScopedClasses['message']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ class: "msg-content" }));
    /** @type {__VLS_StyleScopedClasses['msg-content']} */ ;
    (msg.content);
    // @ts-ignore
    [messages,];
}
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ class: "input-area" }));
/** @type {__VLS_StyleScopedClasses['input-area']} */ ;
var __VLS_43;
/** @ts-ignore @type {typeof __VLS_components.elInput | typeof __VLS_components.ElInput} */
elInput;
// @ts-ignore
var __VLS_44 = __VLS_asFunctionalComponent1(__VLS_43, new __VLS_43(__assign({ 'onKeydown': {} }, { modelValue: (__VLS_ctx.userInput), placeholder: "请输入您的问题...", type: "textarea", rows: (3), resize: "none" })));
var __VLS_45 = __VLS_44.apply(void 0, __spreadArray([__assign({ 'onKeydown': {} }, { modelValue: (__VLS_ctx.userInput), placeholder: "请输入您的问题...", type: "textarea", rows: (3), resize: "none" })], __VLS_functionalComponentArgsRest(__VLS_44), false));
var __VLS_48;
var __VLS_49 = ({ keydown: {} },
    { onKeydown: (__VLS_ctx.sendMessage) });
var __VLS_46;
var __VLS_47;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ class: "actions" }));
/** @type {__VLS_StyleScopedClasses['actions']} */ ;
var __VLS_50;
/** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
elButton;
// @ts-ignore
var __VLS_51 = __VLS_asFunctionalComponent1(__VLS_50, new __VLS_50(__assign({ 'onClick': {} }, { type: (__VLS_ctx.isListening ? 'danger' : 'default'), circle: true, title: "语音输入" })));
var __VLS_52 = __VLS_51.apply(void 0, __spreadArray([__assign({ 'onClick': {} }, { type: (__VLS_ctx.isListening ? 'danger' : 'default'), circle: true, title: "语音输入" })], __VLS_functionalComponentArgsRest(__VLS_51), false));
var __VLS_55;
var __VLS_56 = ({ click: {} },
    { onClick: (__VLS_ctx.toggleSpeech) });
var __VLS_57 = __VLS_53.slots.default;
if (__VLS_ctx.isListening) {
    var __VLS_58 = void 0;
    /** @ts-ignore @type {typeof __VLS_components.elIcon | typeof __VLS_components.ElIcon | typeof __VLS_components.elIcon | typeof __VLS_components.ElIcon} */
    elIcon;
    // @ts-ignore
    var __VLS_59 = __VLS_asFunctionalComponent1(__VLS_58, new __VLS_58(__assign({ class: "is-loading" })));
    var __VLS_60 = __VLS_59.apply(void 0, __spreadArray([__assign({ class: "is-loading" })], __VLS_functionalComponentArgsRest(__VLS_59), false));
    /** @type {__VLS_StyleScopedClasses['is-loading']} */ ;
    var __VLS_63 = __VLS_61.slots.default;
    var __VLS_64 = void 0;
    /** @ts-ignore @type {typeof __VLS_components.Loading} */
    Loading;
    // @ts-ignore
    var __VLS_65 = __VLS_asFunctionalComponent1(__VLS_64, new __VLS_64({}));
    var __VLS_66 = __VLS_65.apply(void 0, __spreadArray([{}], __VLS_functionalComponentArgsRest(__VLS_65), false));
    // @ts-ignore
    [userInput, sendMessage, isListening, isListening, toggleSpeech,];
    var __VLS_61;
}
else {
    var __VLS_69 = void 0;
    /** @ts-ignore @type {typeof __VLS_components.elIcon | typeof __VLS_components.ElIcon | typeof __VLS_components.elIcon | typeof __VLS_components.ElIcon} */
    elIcon;
    // @ts-ignore
    var __VLS_70 = __VLS_asFunctionalComponent1(__VLS_69, new __VLS_69({}));
    var __VLS_71 = __VLS_70.apply(void 0, __spreadArray([{}], __VLS_functionalComponentArgsRest(__VLS_70), false));
    var __VLS_74 = __VLS_72.slots.default;
    var __VLS_75 = void 0;
    /** @ts-ignore @type {typeof __VLS_components.Microphone} */
    Microphone;
    // @ts-ignore
    var __VLS_76 = __VLS_asFunctionalComponent1(__VLS_75, new __VLS_75({}));
    var __VLS_77 = __VLS_76.apply(void 0, __spreadArray([{}], __VLS_functionalComponentArgsRest(__VLS_76), false));
    // @ts-ignore
    [];
    var __VLS_72;
}
// @ts-ignore
[];
var __VLS_53;
var __VLS_54;
var __VLS_80;
/** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
elButton;
// @ts-ignore
var __VLS_81 = __VLS_asFunctionalComponent1(__VLS_80, new __VLS_80(__assign({ 'onClick': {} }, { type: "primary", loading: (__VLS_ctx.loading) })));
var __VLS_82 = __VLS_81.apply(void 0, __spreadArray([__assign({ 'onClick': {} }, { type: "primary", loading: (__VLS_ctx.loading) })], __VLS_functionalComponentArgsRest(__VLS_81), false));
var __VLS_85;
var __VLS_86 = ({ click: {} },
    { onClick: (__VLS_ctx.sendMessage) });
var __VLS_87 = __VLS_83.slots.default;
// @ts-ignore
[sendMessage, loading,];
var __VLS_83;
var __VLS_84;
// @ts-ignore
[];
var __VLS_39;
// @ts-ignore
[];
var __VLS_33;
// @ts-ignore
[];
var __VLS_3;
// @ts-ignore
[];
var __VLS_export = (await Promise.resolve().then(function () { return require('vue'); })).defineComponent({});
exports.default = {};
