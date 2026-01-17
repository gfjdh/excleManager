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
var XLSX = require("xlsx");
var element_plus_1 = require("element-plus");
var tables = (0, vue_1.ref)([]);
var currentFileName = (0, vue_1.ref)('');
var uploadFile = (0, vue_1.ref)(null);
var previewData = (0, vue_1.ref)([]);
var tableStructurePreview = (0, vue_1.ref)([]);
var showPreview = (0, vue_1.ref)(false);
var processing = (0, vue_1.ref)(false);
// New state for import dialog
var importDialogVisible = (0, vue_1.ref)(false);
var activeStep = (0, vue_1.ref)(0);
var aiOutput = (0, vue_1.ref)('');
var importLog = (0, vue_1.ref)([]);
var db = db_1.DBService.getInstance();
(0, vue_1.onMounted)(function () { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, db.init()];
            case 1:
                _a.sent();
                loadTables();
                return [2 /*return*/];
        }
    });
}); });
var loadTables = function () {
    tables.value = db.getTables();
};
var handleFileChange = function (file) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        currentFileName.value = file.name;
        uploadFile.value = file.raw;
        return [2 /*return*/];
    });
}); };
var processFile = function () { return __awaiter(void 0, void 0, void 0, function () {
    var sheets, baseFileName, _loop_1, _i, sheets_1, sheet, e_1;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                if (!uploadFile.value) {
                    element_plus_1.ElMessage.warning('请先选择文件');
                    return [2 /*return*/];
                }
                processing.value = true;
                importDialogVisible.value = true;
                activeStep.value = 0;
                aiOutput.value = '';
                importLog.value = [];
                _a.label = 1;
            case 1:
                _a.trys.push([1, 8, 9, 10]);
                importLog.value.push('开始读取 Excel 文件...');
                // Give UI a chance to render
                return [4 /*yield*/, new Promise(function (r) { return setTimeout(r, 100); })];
            case 2:
                // Give UI a chance to render
                _a.sent();
                return [4 /*yield*/, readExcel(uploadFile.value)];
            case 3:
                sheets = _a.sent();
                if (sheets.length === 0)
                    throw new Error('表格为空或无工作表');
                importLog.value.push("Excel \u8BFB\u53D6\u6210\u529F\uFF0C\u5171 ".concat(sheets.length, " \u4E2A\u5DE5\u4F5C\u8868"));
                activeStep.value = 1;
                baseFileName = currentFileName.value.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_\u4e00-\u9fa5]/g, "_");
                _loop_1 = function (sheet) {
                    var sheetName, data, sample, safeSheetName, tableName, prompt_1, createTableSql, streamError_1, cleanSql, tableInfo, columns;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                sheetName = sheet.sheetName, data = sheet.data;
                                if (data.length === 0) {
                                    importLog.value.push("\u5DE5\u4F5C\u8868 [".concat(sheetName, "] \u4E3A\u7A7A\uFF0C\u8DF3\u8FC7"));
                                    return [2 /*return*/, "continue"];
                                }
                                importLog.value.push("--------------------------------");
                                importLog.value.push("\u5F00\u59CB\u5904\u7406\u5DE5\u4F5C\u8868: ".concat(sheetName));
                                sample = data.slice(0, 5);
                                safeSheetName = sheetName.replace(/[^a-zA-Z0-9_\u4e00-\u9fa5]/g, "_");
                                tableName = sheets.length === 1 ? baseFileName : "".concat(baseFileName, "_").concat(safeSheetName);
                                // 防止表名以数字开头
                                if (/^\d/.test(tableName))
                                    tableName = 'T_' + tableName;
                                prompt_1 = "\n      \u6211\u6709\u4E00\u4E2A Excel \u8868\u683C\u6570\u636E\u7684\u4E8C\u7EF4\u6570\u7EC4\u6837\u672C\uFF08\u524D5\u884C\uFF09\u3002\n      \u6570\u636E\u6837\u672C: ".concat(JSON.stringify(sample), "\u3002\n      \n      \u8BF7\u5206\u6790\u6570\u636E\uFF0C\u63A8\u65AD\u8868\u5934\u548C\u5B57\u6BB5\u7C7B\u578B\uFF0C\u751F\u6210\u4E00\u4E2A SQLite \u7684 CREATE TABLE \u8BED\u53E5\u3002\n      \u8981\u6C42\uFF1A\n      1. \u8868\u540D\u5FC5\u987B\u662F \"").concat(tableName, "\"\u3002\n      2. \u901A\u5E38\u7B2C\u4E00\u884C\u662F\u8868\u5934\u3002\u5982\u679C\u7B2C\u4E00\u884C\u67D0\u4E9B\u5217\u4E3A\u7A7A\uFF0C\u8BF7\u81EA\u52A8\u751F\u6210\u5B57\u6BB5\u540D (\u5982 field_B, field_C)\u3002\n      3. \u5FC5\u987B\u786E\u4FDD\u5217\u540D\u552F\u4E00\uFF1A\u5982\u679C\u53D1\u73B0\u591A\u884C\u5D4C\u5957\u7684\u8868\u5934\u540D\u79F0\uFF0C\u8BF7\u5408\u7406\u8C03\u6574\u5217\u540D\uFF0C\u4EE5\u907F\u514D \"duplicate column name\" \u9519\u8BEF\u3002\n      4. \u6839\u636E\u6570\u636E\u63A8\u65AD\u5B57\u6BB5\u7C7B\u578B (INTEGER, REAL, TEXT)\u3002\n      5. \u5B57\u6BB5\u987A\u5E8F\u5FC5\u987B\u4E0E Excel \u5217\u987A\u5E8F\u5B8C\u5168\u4E00\u81F4 (\u4ECE\u5DE6\u5230\u53F3)\u3002\n      6. \u4E0D\u8981\u521B\u5EFA\u6837\u672C\u6570\u636E\u4E2D\u4E0D\u5B58\u5728\u7684\u989D\u5916\u5B57\u6BB5\u3002\n      7. \u53EA\u8FD4\u56DE\u4E00\u6761 CREATE TABLE SQL\u8BED\u53E5\u3002\u4E0D\u8981\u5305\u542B markdown \u683C\u5F0F\uFF0C\u4E0D\u8981\u5176\u4ED6\u5E9F\u8BDD\u3002\n      ");
                                importLog.value.push("\u6B63\u5728\u5206\u6790 [".concat(sheetName, "] \u7ED3\u6784..."));
                                createTableSql = '';
                                _b.label = 1;
                            case 1:
                                _b.trys.push([1, 3, , 4]);
                                return [4 /*yield*/, ai_1.AIService.chatStream([
                                        { role: 'system', content: '你是一个数据库专家。' },
                                        { role: 'user', content: prompt_1 }
                                    ], function (chunk) {
                                        createTableSql += chunk;
                                        aiOutput.value = createTableSql;
                                    })];
                            case 2:
                                _b.sent();
                                return [3 /*break*/, 4];
                            case 3:
                                streamError_1 = _b.sent();
                                throw streamError_1;
                            case 4:
                                if (!createTableSql)
                                    throw new Error("AI \u751F\u6210 [".concat(sheetName, "] SQL \u5931\u8D25"));
                                cleanSql = createTableSql.replace(/```sql/g, '').replace(/```/g, '').trim();
                                aiOutput.value = cleanSql;
                                importLog.value.push("[".concat(sheetName, "] AI \u7ED3\u6784\u751F\u6210\u5B8C\u6210"));
                                // 3. 执行建表
                                return [4 /*yield*/, new Promise(function (r) { return setTimeout(r, 100); })];
                            case 5:
                                // 3. 执行建表
                                _b.sent();
                                db.run("DROP TABLE IF EXISTS \"".concat(tableName, "\""));
                                db.run(cleanSql);
                                importLog.value.push("\u8868 \"".concat(tableName, "\" \u521B\u5EFA\u6210\u529F"));
                                tableInfo = db.getTableInfo(tableName);
                                // 插入数据
                                importLog.value.push("\u6B63\u5728\u5411 \"".concat(tableName, "\" \u63D2\u5165\u6570\u636E..."));
                                return [4 /*yield*/, new Promise(function (r) { return setTimeout(r, 100); })];
                            case 6:
                                _b.sent();
                                columns = db.getTableInfo(tableName)[0].values.map(function (c) { return c[1]; });
                                return [4 /*yield*/, insertData(tableName, data, columns)];
                            case 7:
                                _b.sent();
                                importLog.value.push("[".concat(sheetName, "] \u6570\u636E\u63D2\u5165\u6210\u529F"));
                                return [2 /*return*/];
                        }
                    });
                };
                _i = 0, sheets_1 = sheets;
                _a.label = 4;
            case 4:
                if (!(_i < sheets_1.length)) return [3 /*break*/, 7];
                sheet = sheets_1[_i];
                return [5 /*yield**/, _loop_1(sheet)];
            case 5:
                _a.sent();
                _a.label = 6;
            case 6:
                _i++;
                return [3 /*break*/, 4];
            case 7:
                activeStep.value = 3;
                element_plus_1.ElMessage.success("\u5BFC\u5165\u6210\u529F");
                loadTables();
                // Cleaning up state
                currentFileName.value = '';
                uploadFile.value = null;
                return [3 /*break*/, 10];
            case 8:
                e_1 = _a.sent();
                console.error(e_1);
                importLog.value.push("\u5BFC\u5165\u5931\u8D25: ".concat(e_1.message));
                element_plus_1.ElMessage.error('导入失败: ' + e_1.message);
                return [3 /*break*/, 10];
            case 9:
                processing.value = false;
                return [7 /*endfinally*/];
            case 10: return [2 /*return*/];
        }
    });
}); };
var readExcel = function (file) {
    return new Promise(function (resolve, reject) {
        var reader = new FileReader();
        reader.onload = function (e) {
            var _a;
            try {
                var wb_1 = XLSX.read((_a = e.target) === null || _a === void 0 ? void 0 : _a.result, { type: 'array' });
                var result = wb_1.SheetNames.map(function (name) { return ({
                    sheetName: name,
                    data: XLSX.utils.sheet_to_json(wb_1.Sheets[name], { header: 1 })
                }); });
                resolve(result);
            }
            catch (err) {
                reject(err);
            }
        };
        reader.onerror = reject;
        reader.readAsArrayBuffer(file);
    });
};
var insertData = function (tableName, data, columns) { return __awaiter(void 0, void 0, void 0, function () {
    var colNames, dataRows, _loop_2, _i, dataRows_1, row;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                if (data.length <= 1)
                    return [2 /*return*/]; // 只有表头或空
                colNames = columns.map(function (c) { return "\"".concat(c, "\""); }).join(',');
                dataRows = data.slice(1);
                // 使用事务批量插入
                db.exec('BEGIN TRANSACTION');
                try {
                    _loop_2 = function (row) {
                        if (!row || row.length === 0)
                            return "continue";
                        // 构造 values，确保与 columns 数量一致
                        // row 可能比 columns 短 (后面为空)，或者长 (数据多于表头)
                        // 我们以生成的 columns 数量为准
                        var values = columns.map(function (_, index) {
                            var val = row[index];
                            if (typeof val === 'string')
                                return "'".concat(val.replace(/'/g, "''"), "'");
                            if (val === null || val === undefined)
                                return 'NULL';
                            return val;
                        });
                        db.exec("INSERT INTO \"".concat(tableName, "\" (").concat(colNames, ") VALUES (").concat(values.join(','), ")"));
                    };
                    for (_i = 0, dataRows_1 = dataRows; _i < dataRows_1.length; _i++) {
                        row = dataRows_1[_i];
                        _loop_2(row);
                    }
                    db.exec('COMMIT');
                }
                catch (e) {
                    db.exec('ROLLBACK');
                    throw e;
                }
                return [4 /*yield*/, db.save()]; // Only save once at the end
            case 1:
                _a.sent(); // Only save once at the end
                return [2 /*return*/];
        }
    });
}); };
var deleteTable = function (name) {
    try {
        db.dropTable(name);
        loadTables();
        element_plus_1.ElMessage.success('删除成功');
        if (previewData.value && showPreview.value)
            showPreview.value = false;
    }
    catch (e) {
        element_plus_1.ElMessage.error('删除失败');
    }
};
var viewTable = function (name) {
    try {
        // Get table info
        var info = db.getTableInfo(name);
        // The result from PRAGMA table_info is [[cid, name, type, notnull, dflt_value, pk]]
        if (info.length > 0) {
            tableStructurePreview.value = info[0].values.map(function (v) { return ({
                cid: v[0],
                name: v[1],
                type: v[2],
                pk: v[5]
            }); });
        }
        // Get table data
        var res = db.exec("SELECT * FROM \"".concat(name, "\" LIMIT 20"));
        if (res.length > 0) {
            var columns_1 = res[0].columns;
            var values = res[0].values;
            previewData.value = values.map(function (row) {
                var obj = {};
                columns_1.forEach(function (col, idx) {
                    obj[col] = row[idx];
                });
                return obj;
            });
        }
        else {
            previewData.value = [];
        }
        showPreview.value = true;
    }
    catch (e) {
        console.error(e);
        element_plus_1.ElMessage.error('查询数据失败');
    }
};
var __VLS_ctx = __assign(__assign({}, {}), {});
var __VLS_components;
var __VLS_intrinsics;
var __VLS_directives;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ class: "import-view" }));
/** @type {__VLS_StyleScopedClasses['import-view']} */ ;
var __VLS_0;
/** @ts-ignore @type {typeof __VLS_components.elCard | typeof __VLS_components.ElCard | typeof __VLS_components.elCard | typeof __VLS_components.ElCard} */
elCard;
// @ts-ignore
var __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new __VLS_0(__assign({ class: "box-card" })));
var __VLS_2 = __VLS_1.apply(void 0, __spreadArray([__assign({ class: "box-card" })], __VLS_functionalComponentArgsRest(__VLS_1), false));
/** @type {__VLS_StyleScopedClasses['box-card']} */ ;
var __VLS_5 = __VLS_3.slots.default;
{
    var __VLS_6 = __VLS_3.slots.header;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ class: "card-header" }));
    /** @type {__VLS_StyleScopedClasses['card-header']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
}
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ class: "upload-area" }));
/** @type {__VLS_StyleScopedClasses['upload-area']} */ ;
var __VLS_7;
/** @ts-ignore @type {typeof __VLS_components.elUpload | typeof __VLS_components.ElUpload | typeof __VLS_components.elUpload | typeof __VLS_components.ElUpload} */
elUpload;
// @ts-ignore
var __VLS_8 = __VLS_asFunctionalComponent1(__VLS_7, new __VLS_7({
    drag: true,
    action: "#",
    autoUpload: (false),
    onChange: (__VLS_ctx.handleFileChange),
    accept: ".xlsx, .xls",
    limit: (1),
}));
var __VLS_9 = __VLS_8.apply(void 0, __spreadArray([{
        drag: true,
        action: "#",
        autoUpload: (false),
        onChange: (__VLS_ctx.handleFileChange),
        accept: ".xlsx, .xls",
        limit: (1),
    }], __VLS_functionalComponentArgsRest(__VLS_8), false));
var __VLS_12 = __VLS_10.slots.default;
var __VLS_13;
/** @ts-ignore @type {typeof __VLS_components.elIcon | typeof __VLS_components.ElIcon | typeof __VLS_components.elIcon | typeof __VLS_components.ElIcon} */
elIcon;
// @ts-ignore
var __VLS_14 = __VLS_asFunctionalComponent1(__VLS_13, new __VLS_13(__assign({ class: "el-icon--upload" })));
var __VLS_15 = __VLS_14.apply(void 0, __spreadArray([__assign({ class: "el-icon--upload" })], __VLS_functionalComponentArgsRest(__VLS_14), false));
/** @type {__VLS_StyleScopedClasses['el-icon--upload']} */ ;
var __VLS_18 = __VLS_16.slots.default;
var __VLS_19;
/** @ts-ignore @type {typeof __VLS_components.uploadFilled | typeof __VLS_components.UploadFilled} */
uploadFilled;
// @ts-ignore
var __VLS_20 = __VLS_asFunctionalComponent1(__VLS_19, new __VLS_19({}));
var __VLS_21 = __VLS_20.apply(void 0, __spreadArray([{}], __VLS_functionalComponentArgsRest(__VLS_20), false));
// @ts-ignore
[handleFileChange,];
var __VLS_16;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ class: "el-upload__text" }));
/** @type {__VLS_StyleScopedClasses['el-upload__text']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.em, __VLS_intrinsics.em)({});
// @ts-ignore
[];
var __VLS_10;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ style: {} }));
var __VLS_24;
/** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
elButton;
// @ts-ignore
var __VLS_25 = __VLS_asFunctionalComponent1(__VLS_24, new __VLS_24(__assign({ 'onClick': {} }, { type: "primary", loading: (__VLS_ctx.processing), disabled: (!__VLS_ctx.uploadFile) })));
var __VLS_26 = __VLS_25.apply(void 0, __spreadArray([__assign({ 'onClick': {} }, { type: "primary", loading: (__VLS_ctx.processing), disabled: (!__VLS_ctx.uploadFile) })], __VLS_functionalComponentArgsRest(__VLS_25), false));
var __VLS_29;
var __VLS_30 = ({ click: {} },
    { onClick: (__VLS_ctx.processFile) });
var __VLS_31 = __VLS_27.slots.default;
// @ts-ignore
[processing, uploadFile, processFile,];
var __VLS_27;
var __VLS_28;
// @ts-ignore
[];
var __VLS_3;
var __VLS_32;
/** @ts-ignore @type {typeof __VLS_components.elCard | typeof __VLS_components.ElCard | typeof __VLS_components.elCard | typeof __VLS_components.ElCard} */
elCard;
// @ts-ignore
var __VLS_33 = __VLS_asFunctionalComponent1(__VLS_32, new __VLS_32(__assign({ class: "box-card" }, { style: {} })));
var __VLS_34 = __VLS_33.apply(void 0, __spreadArray([__assign({ class: "box-card" }, { style: {} })], __VLS_functionalComponentArgsRest(__VLS_33), false));
/** @type {__VLS_StyleScopedClasses['box-card']} */ ;
var __VLS_37 = __VLS_35.slots.default;
{
    var __VLS_38 = __VLS_35.slots.header;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ class: "card-header" }));
    /** @type {__VLS_StyleScopedClasses['card-header']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    var __VLS_39 = void 0;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    var __VLS_40 = __VLS_asFunctionalComponent1(__VLS_39, new __VLS_39(__assign({ 'onClick': {} }, { type: "text" })));
    var __VLS_41 = __VLS_40.apply(void 0, __spreadArray([__assign({ 'onClick': {} }, { type: "text" })], __VLS_functionalComponentArgsRest(__VLS_40), false));
    var __VLS_44 = void 0;
    var __VLS_45 = ({ click: {} },
        { onClick: (__VLS_ctx.loadTables) });
    var __VLS_46 = __VLS_42.slots.default;
    // @ts-ignore
    [loadTables,];
    var __VLS_42;
    var __VLS_43;
    // @ts-ignore
    [];
}
var __VLS_47;
/** @ts-ignore @type {typeof __VLS_components.elTable | typeof __VLS_components.ElTable | typeof __VLS_components.elTable | typeof __VLS_components.ElTable} */
elTable;
// @ts-ignore
var __VLS_48 = __VLS_asFunctionalComponent1(__VLS_47, new __VLS_47(__assign({ data: (__VLS_ctx.tables.map(function (t) { return ({ name: t }); })) }, { style: {} })));
var __VLS_49 = __VLS_48.apply(void 0, __spreadArray([__assign({ data: (__VLS_ctx.tables.map(function (t) { return ({ name: t }); })) }, { style: {} })], __VLS_functionalComponentArgsRest(__VLS_48), false));
var __VLS_52 = __VLS_50.slots.default;
var __VLS_53;
/** @ts-ignore @type {typeof __VLS_components.elTableColumn | typeof __VLS_components.ElTableColumn} */
elTableColumn;
// @ts-ignore
var __VLS_54 = __VLS_asFunctionalComponent1(__VLS_53, new __VLS_53({
    prop: "name",
    label: "表名",
}));
var __VLS_55 = __VLS_54.apply(void 0, __spreadArray([{
        prop: "name",
        label: "表名",
    }], __VLS_functionalComponentArgsRest(__VLS_54), false));
var __VLS_58;
/** @ts-ignore @type {typeof __VLS_components.elTableColumn | typeof __VLS_components.ElTableColumn | typeof __VLS_components.elTableColumn | typeof __VLS_components.ElTableColumn} */
elTableColumn;
// @ts-ignore
var __VLS_59 = __VLS_asFunctionalComponent1(__VLS_58, new __VLS_58({
    label: "操作",
    width: "200",
}));
var __VLS_60 = __VLS_59.apply(void 0, __spreadArray([{
        label: "操作",
        width: "200",
    }], __VLS_functionalComponentArgsRest(__VLS_59), false));
var __VLS_63 = __VLS_61.slots.default;
{
    var __VLS_64 = __VLS_61.slots.default;
    var scope_1 = __VLS_vSlot(__VLS_64)[0];
    var __VLS_65 = void 0;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    var __VLS_66 = __VLS_asFunctionalComponent1(__VLS_65, new __VLS_65(__assign({ 'onClick': {} }, { size: "small" })));
    var __VLS_67 = __VLS_66.apply(void 0, __spreadArray([__assign({ 'onClick': {} }, { size: "small" })], __VLS_functionalComponentArgsRest(__VLS_66), false));
    var __VLS_70 = void 0;
    var __VLS_71 = ({ click: {} },
        { onClick: function () {
                var _a = [];
                for (var _i = 0; _i < arguments.length; _i++) {
                    _a[_i] = arguments[_i];
                }
                var $event = _a[0];
                __VLS_ctx.viewTable(scope_1.row.name);
                // @ts-ignore
                [tables, viewTable,];
            } });
    var __VLS_72 = __VLS_68.slots.default;
    // @ts-ignore
    [];
    var __VLS_68;
    var __VLS_69;
    var __VLS_73 = void 0;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    var __VLS_74 = __VLS_asFunctionalComponent1(__VLS_73, new __VLS_73(__assign({ 'onClick': {} }, { size: "small", type: "danger" })));
    var __VLS_75 = __VLS_74.apply(void 0, __spreadArray([__assign({ 'onClick': {} }, { size: "small", type: "danger" })], __VLS_functionalComponentArgsRest(__VLS_74), false));
    var __VLS_78 = void 0;
    var __VLS_79 = ({ click: {} },
        { onClick: function () {
                var _a = [];
                for (var _i = 0; _i < arguments.length; _i++) {
                    _a[_i] = arguments[_i];
                }
                var $event = _a[0];
                __VLS_ctx.deleteTable(scope_1.row.name);
                // @ts-ignore
                [deleteTable,];
            } });
    var __VLS_80 = __VLS_76.slots.default;
    // @ts-ignore
    [];
    var __VLS_76;
    var __VLS_77;
    // @ts-ignore
    [];
}
// @ts-ignore
[];
var __VLS_61;
// @ts-ignore
[];
var __VLS_50;
// @ts-ignore
[];
var __VLS_35;
var __VLS_81;
/** @ts-ignore @type {typeof __VLS_components.elDialog | typeof __VLS_components.ElDialog | typeof __VLS_components.elDialog | typeof __VLS_components.ElDialog} */
elDialog;
// @ts-ignore
var __VLS_82 = __VLS_asFunctionalComponent1(__VLS_81, new __VLS_81({
    modelValue: (__VLS_ctx.importDialogVisible),
    title: "导入进度",
    width: "60%",
    closeOnClickModal: (false),
    closeOnPressEscape: (false),
    showClose: (!__VLS_ctx.processing),
}));
var __VLS_83 = __VLS_82.apply(void 0, __spreadArray([{
        modelValue: (__VLS_ctx.importDialogVisible),
        title: "导入进度",
        width: "60%",
        closeOnClickModal: (false),
        closeOnPressEscape: (false),
        showClose: (!__VLS_ctx.processing),
    }], __VLS_functionalComponentArgsRest(__VLS_82), false));
var __VLS_86 = __VLS_84.slots.default;
var __VLS_87;
/** @ts-ignore @type {typeof __VLS_components.elSteps | typeof __VLS_components.ElSteps | typeof __VLS_components.elSteps | typeof __VLS_components.ElSteps} */
elSteps;
// @ts-ignore
var __VLS_88 = __VLS_asFunctionalComponent1(__VLS_87, new __VLS_87(__assign({ active: (__VLS_ctx.activeStep), finishStatus: "success", alignCenter: true }, { style: {} })));
var __VLS_89 = __VLS_88.apply(void 0, __spreadArray([__assign({ active: (__VLS_ctx.activeStep), finishStatus: "success", alignCenter: true }, { style: {} })], __VLS_functionalComponentArgsRest(__VLS_88), false));
var __VLS_92 = __VLS_90.slots.default;
var __VLS_93;
/** @ts-ignore @type {typeof __VLS_components.elStep | typeof __VLS_components.ElStep} */
elStep;
// @ts-ignore
var __VLS_94 = __VLS_asFunctionalComponent1(__VLS_93, new __VLS_93({
    title: "读取文件",
}));
var __VLS_95 = __VLS_94.apply(void 0, __spreadArray([{
        title: "读取文件",
    }], __VLS_functionalComponentArgsRest(__VLS_94), false));
var __VLS_98;
/** @ts-ignore @type {typeof __VLS_components.elStep | typeof __VLS_components.ElStep} */
elStep;
// @ts-ignore
var __VLS_99 = __VLS_asFunctionalComponent1(__VLS_98, new __VLS_98({
    title: "AI生成结构",
}));
var __VLS_100 = __VLS_99.apply(void 0, __spreadArray([{
        title: "AI生成结构",
    }], __VLS_functionalComponentArgsRest(__VLS_99), false));
var __VLS_103;
/** @ts-ignore @type {typeof __VLS_components.elStep | typeof __VLS_components.ElStep} */
elStep;
// @ts-ignore
var __VLS_104 = __VLS_asFunctionalComponent1(__VLS_103, new __VLS_103({
    title: "创建表与插入",
}));
var __VLS_105 = __VLS_104.apply(void 0, __spreadArray([{
        title: "创建表与插入",
    }], __VLS_functionalComponentArgsRest(__VLS_104), false));
// @ts-ignore
[processing, importDialogVisible, activeStep,];
var __VLS_90;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ style: {} }));
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ style: {} }));
if (__VLS_ctx.aiOutput) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ style: {} }));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ style: {} }));
    (__VLS_ctx.aiOutput);
}
if (__VLS_ctx.importLog.length > 0) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ style: {} }));
    for (var _i = 0, _a = __VLS_vFor((__VLS_ctx.importLog)); _i < _a.length; _i++) {
        var _b = _a[_i], log = _b[0], index = _b[1];
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)(__assign({ key: (index) }, { style: {} }));
        (log);
        // @ts-ignore
        [aiOutput, aiOutput, importLog, importLog,];
    }
}
{
    var __VLS_108 = __VLS_84.slots.footer;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)(__assign({ class: "dialog-footer" }));
    /** @type {__VLS_StyleScopedClasses['dialog-footer']} */ ;
    var __VLS_109 = void 0;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    var __VLS_110 = __VLS_asFunctionalComponent1(__VLS_109, new __VLS_109(__assign({ 'onClick': {} }, { disabled: (__VLS_ctx.processing) })));
    var __VLS_111 = __VLS_110.apply(void 0, __spreadArray([__assign({ 'onClick': {} }, { disabled: (__VLS_ctx.processing) })], __VLS_functionalComponentArgsRest(__VLS_110), false));
    var __VLS_114 = void 0;
    var __VLS_115 = ({ click: {} },
        { onClick: function () {
                var _a = [];
                for (var _i = 0; _i < arguments.length; _i++) {
                    _a[_i] = arguments[_i];
                }
                var $event = _a[0];
                __VLS_ctx.importDialogVisible = false;
                // @ts-ignore
                [processing, importDialogVisible,];
            } });
    var __VLS_116 = __VLS_112.slots.default;
    // @ts-ignore
    [];
    var __VLS_112;
    var __VLS_113;
    // @ts-ignore
    [];
}
// @ts-ignore
[];
var __VLS_84;
var __VLS_117;
/** @ts-ignore @type {typeof __VLS_components.elDialog | typeof __VLS_components.ElDialog | typeof __VLS_components.elDialog | typeof __VLS_components.ElDialog} */
elDialog;
// @ts-ignore
var __VLS_118 = __VLS_asFunctionalComponent1(__VLS_117, new __VLS_117({
    modelValue: (__VLS_ctx.showPreview),
    title: "数据预览 & 结构",
    width: "80%",
}));
var __VLS_119 = __VLS_118.apply(void 0, __spreadArray([{
        modelValue: (__VLS_ctx.showPreview),
        title: "数据预览 & 结构",
        width: "80%",
    }], __VLS_functionalComponentArgsRest(__VLS_118), false));
var __VLS_122 = __VLS_120.slots.default;
__VLS_asFunctionalElement1(__VLS_intrinsics.h3, __VLS_intrinsics.h3)({});
var __VLS_123;
/** @ts-ignore @type {typeof __VLS_components.elTable | typeof __VLS_components.ElTable | typeof __VLS_components.elTable | typeof __VLS_components.ElTable} */
elTable;
// @ts-ignore
var __VLS_124 = __VLS_asFunctionalComponent1(__VLS_123, new __VLS_123(__assign({ data: (__VLS_ctx.tableStructurePreview), border: true, size: "small" }, { style: {} })));
var __VLS_125 = __VLS_124.apply(void 0, __spreadArray([__assign({ data: (__VLS_ctx.tableStructurePreview), border: true, size: "small" }, { style: {} })], __VLS_functionalComponentArgsRest(__VLS_124), false));
var __VLS_128 = __VLS_126.slots.default;
var __VLS_129;
/** @ts-ignore @type {typeof __VLS_components.elTableColumn | typeof __VLS_components.ElTableColumn} */
elTableColumn;
// @ts-ignore
var __VLS_130 = __VLS_asFunctionalComponent1(__VLS_129, new __VLS_129({
    prop: "cid",
    label: "ID",
    width: "50",
}));
var __VLS_131 = __VLS_130.apply(void 0, __spreadArray([{
        prop: "cid",
        label: "ID",
        width: "50",
    }], __VLS_functionalComponentArgsRest(__VLS_130), false));
var __VLS_134;
/** @ts-ignore @type {typeof __VLS_components.elTableColumn | typeof __VLS_components.ElTableColumn} */
elTableColumn;
// @ts-ignore
var __VLS_135 = __VLS_asFunctionalComponent1(__VLS_134, new __VLS_134({
    prop: "name",
    label: "字段名",
}));
var __VLS_136 = __VLS_135.apply(void 0, __spreadArray([{
        prop: "name",
        label: "字段名",
    }], __VLS_functionalComponentArgsRest(__VLS_135), false));
var __VLS_139;
/** @ts-ignore @type {typeof __VLS_components.elTableColumn | typeof __VLS_components.ElTableColumn} */
elTableColumn;
// @ts-ignore
var __VLS_140 = __VLS_asFunctionalComponent1(__VLS_139, new __VLS_139({
    prop: "type",
    label: "类型",
}));
var __VLS_141 = __VLS_140.apply(void 0, __spreadArray([{
        prop: "type",
        label: "类型",
    }], __VLS_functionalComponentArgsRest(__VLS_140), false));
var __VLS_144;
/** @ts-ignore @type {typeof __VLS_components.elTableColumn | typeof __VLS_components.ElTableColumn} */
elTableColumn;
// @ts-ignore
var __VLS_145 = __VLS_asFunctionalComponent1(__VLS_144, new __VLS_144({
    prop: "pk",
    label: "主键",
}));
var __VLS_146 = __VLS_145.apply(void 0, __spreadArray([{
        prop: "pk",
        label: "主键",
    }], __VLS_functionalComponentArgsRest(__VLS_145), false));
// @ts-ignore
[showPreview, tableStructurePreview,];
var __VLS_126;
__VLS_asFunctionalElement1(__VLS_intrinsics.h3, __VLS_intrinsics.h3)({});
var __VLS_149;
/** @ts-ignore @type {typeof __VLS_components.elTable | typeof __VLS_components.ElTable | typeof __VLS_components.elTable | typeof __VLS_components.ElTable} */
elTable;
// @ts-ignore
var __VLS_150 = __VLS_asFunctionalComponent1(__VLS_149, new __VLS_149({
    data: (__VLS_ctx.previewData),
    border: true,
    height: "400",
}));
var __VLS_151 = __VLS_150.apply(void 0, __spreadArray([{
        data: (__VLS_ctx.previewData),
        border: true,
        height: "400",
    }], __VLS_functionalComponentArgsRest(__VLS_150), false));
var __VLS_154 = __VLS_152.slots.default;
for (var _c = 0, _d = __VLS_vFor((Object.keys(__VLS_ctx.previewData[0] || {}))); _c < _d.length; _c++) {
    var col = _d[_c][0];
    var __VLS_155 = void 0;
    /** @ts-ignore @type {typeof __VLS_components.elTableColumn | typeof __VLS_components.ElTableColumn} */
    elTableColumn;
    // @ts-ignore
    var __VLS_156 = __VLS_asFunctionalComponent1(__VLS_155, new __VLS_155({
        key: (col),
        prop: (col),
        label: (col),
    }));
    var __VLS_157 = __VLS_156.apply(void 0, __spreadArray([{
            key: (col),
            prop: (col),
            label: (col),
        }], __VLS_functionalComponentArgsRest(__VLS_156), false));
    // @ts-ignore
    [previewData, previewData,];
}
// @ts-ignore
[];
var __VLS_152;
// @ts-ignore
[];
var __VLS_120;
// @ts-ignore
[];
var __VLS_export = (await Promise.resolve().then(function () { return require('vue'); })).defineComponent({});
exports.default = {};
