
const { Schema, model } = require('mongoose');

const Database = new Schema({
    guild: String,
    user: String,
    another_character: { type: Boolean, default: false },
    characters: [{
        cash: { type: Number, default: 0 },
        bank: { type: Number, default: 0 },
        id: {
            type: Object,
            default: {
                first: "",
                last: "",
                date: "",
                place: "",
                gender: "",
                number: 0,
                job: "citizen",
                accepted: false,
                police_data: { code: 0, sector: "", rank: "", wings: "", notes: "" },
                paramedic_data: { code: 0, rank: "", wings: "" },
            }
        },
        inv: Array,
        clamped: { type: Boolean, default: false },
        clamp_before: { type: Boolean, default: false },
        builds: Array,

        // ✅ تعديل قسم السيارات
        cars: [{
            name: String,          // اسم السيارة
            ownedAt: { type: Number, default: 0 }  // وقت الامتلاك (Timestamp)
        }],

        twitter: String,
        contacts: Array,
        headquarters: Array,

        lastMealTimes: {
            eat: { type: Number, default: 0 },
            drink: { type: Number, default: 0 }
        },

        police_points: {
            type: Array, default: [
                { name: "login", value: 0 },
                { name: "citizen_violation", value: 0 },
                { name: "weapon_confiscation", value: 0 },
                { name: "arrest_criminal", value: 0 },
                { name: "theft_case", value: 0 },
                { name: "taking_operations", value: 0 },
                { name: "others", value: 0 }
            ]
        },

        violations: { type: Array, default: [] },

        washerUsage: { type: Number, default: 0 },

        upgradeLevel: { type: Number, default: 0 },

        robberyXP: { type: Number, default: 0 }
    }],

    points: {
        id: { type: Number, default: 0 },
        gmc: { type: Number, default: 0 },
        start_game: { type: Number, default: 0 },
        join_game: { type: Number, default: 0 },
        assistant_game: { type: Number, default: 0 },
        take_ticket: { type: Number, default: 0 },
        take_report: { type: Number, default: 0 },
        others: { type: Number, default: 0 },
        tf3el: { type: Number, default: 0 },

        hire: { type: Number, default: 0 }
    },

    lastUpgrade: { type: Date, default: new Date(0) },

    vacation: {
        active: { type: Boolean, default: false },
        roles: { type: Array, default: [] },
        reason: { type: String, default: "" },
        endAt: { type: Number, default: 0 },
        cooldown: { type: Number, default: 0 },
        notified: { type: Boolean, default: false }
    }
});

module.exports = model("userBase", Database);
