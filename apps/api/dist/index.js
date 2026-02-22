"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
// Load env from root .env
dotenv_1.default.config({ path: path_1.default.join(__dirname, '../../../.env') });
dotenv_1.default.config();
const auth_1 = __importDefault(require("./routes/auth"));
const segments_1 = __importDefault(require("./routes/segments"));
const reports_1 = __importDefault(require("./routes/reports"));
const app = (0, express_1.default)();
const port = process.env.PORT || 5000;
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express_1.default.json());
// Routes
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/auth', auth_1.default);
app.use('/segments', segments_1.default);
app.use('/', reports_1.default); // Contains /segments/:id/reports and /admin/reports
mongoose_1.default.connect(process.env.MONGODB_URI || 'mongodb://admin:secret@localhost:27017/footpathranker?authSource=admin')
    .then(() => {
    console.log('MongoDB connected');
    app.listen(port, () => {
        console.log(`API running on port ${port}`);
    });
})
    .catch((err) => {
    console.error('MongoDB connection error:', err);
});
