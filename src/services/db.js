"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.DBService = void 0;
var sql_js_1 = require("sql.js");
var DB_NAME = 'sql_db';
var STORE_NAME = 'db_store';
var DB_KEY = 'sqlite_dump';
var DBService = /** @class */ (function () {
    function DBService() {
        this.db = null;
    }
    DBService.getInstance = function () {
        if (!DBService.instance) {
            DBService.instance = new DBService();
        }
        return DBService.instance;
    };
    DBService.prototype.init = function () {
        return __awaiter(this, void 0, void 0, function () {
            var SQL, savedData, e_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (this.db)
                            return [2 /*return*/];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, , 5]);
                        return [4 /*yield*/, (0, sql_js_1.default)({
                                locateFile: function () { return "/sql-wasm.wasm"; }
                            })];
                    case 2:
                        SQL = _a.sent();
                        return [4 /*yield*/, this.loadFromIndexedDB()];
                    case 3:
                        savedData = _a.sent();
                        if (savedData) {
                            this.db = new SQL.Database(new Uint8Array(savedData));
                        }
                        else {
                            this.db = new SQL.Database();
                        }
                        console.log('Database initialized');
                        return [3 /*break*/, 5];
                    case 4:
                        e_1 = _a.sent();
                        console.error('Failed to initialize database', e_1);
                        throw e_1;
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    DBService.prototype.loadFromIndexedDB = function () {
        return new Promise(function (resolve, reject) {
            var request = indexedDB.open(DB_NAME, 1);
            request.onupgradeneeded = function (e) {
                var db = e.target.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME);
                }
            };
            request.onsuccess = function (e) {
                var db = e.target.result;
                var tx = db.transaction(STORE_NAME, 'readonly');
                var store = tx.objectStore(STORE_NAME);
                var getReq = store.get(DB_KEY);
                getReq.onsuccess = function () { return resolve(getReq.result); };
                getReq.onerror = function () { return reject(getReq.error); };
            };
            request.onerror = function (e) { return reject(request.error); };
        });
    };
    DBService.prototype.save = function () {
        return __awaiter(this, void 0, void 0, function () {
            var data;
            return __generator(this, function (_a) {
                if (!this.db)
                    return [2 /*return*/];
                data = this.db.export();
                return [2 /*return*/, new Promise(function (resolve, reject) {
                        var request = indexedDB.open(DB_NAME, 1);
                        request.onsuccess = function (e) {
                            var db = e.target.result;
                            var tx = db.transaction(STORE_NAME, 'readwrite');
                            var store = tx.objectStore(STORE_NAME);
                            var putReq = store.put(data, DB_KEY);
                            putReq.onsuccess = function () { return resolve(); };
                            putReq.onerror = function () { return reject(putReq.error); };
                        };
                        request.onerror = function () { return reject(request.error); };
                    })];
            });
        });
    };
    DBService.prototype.exec = function (sql) {
        if (!this.db)
            throw new Error("DB not initialized");
        return this.db.exec(sql);
    };
    DBService.prototype.run = function (sql) {
        if (!this.db)
            throw new Error("DB not initialized");
        this.db.run(sql);
        this.save(); // Auto save after modification
    };
    // High level helpers
    DBService.prototype.getTables = function () {
        try {
            var res = this.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
            if (res.length > 0 && res[0].values) {
                return res[0].values.flat();
            }
        }
        catch (e) {
            console.error("Error getting tables", e);
        }
        return [];
    };
    DBService.prototype.getTableInfo = function (tableName) {
        return this.exec("PRAGMA table_info(\"".concat(tableName, "\")"));
    };
    DBService.prototype.dropTable = function (tableName) {
        this.run("DROP TABLE IF EXISTS \"".concat(tableName, "\""));
    };
    return DBService;
}());
exports.DBService = DBService;
