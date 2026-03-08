const { Schema, model } = require('mongoose');

const Database = new Schema({
    militaryViolations: { type: Array, default: [] },
    guild: String,
    idd: {
        admin: String,
        channel: String,
        role: String,
        log: String
    },
    points_admin: String,
    games_admin: String,
    joins: Array,
    policejoins: Array,
    game: { type: Boolean, default: false },
    gameStartAt: { type: Number, default: null },
    staff_role: String,
    game_channels: {
        start_game: String,
        ads: String,
        join: String
    },
    staff_channels: {
        voice: String,
        text: String,
        voiceAds: String,
        textAds: String,
    },
    comes: {
        admin: String,
        channel: String,
        all: Array,
        log: String
    },
    tf3el: {
        add: Array,
        remove: Array,
        log: String
    },
    ticketCounts: {  
        type: Map,
        of: Number,
        default: {}
    },
    claimed: [],
    bank_log: String,
    bank_admin: String,
    inv_admin: String,
    status: Object,
    show_inv_channel: String,
    tshher_channel: String,
    magic_admin: String,
    gmc_admin: String,
    mafia_coin: String,
    police_admin: String,
    phone: {
        nineoneone: String,
        gmc: String,
    },
    levels: {
        "1": String,
        "2": String,
        "3": String,
        "4": String,
        "5": String
    },
    make_log: String,
    police_log: String,
    blacklist: String,
    reasons: { type: Array, default: [] },
    ban_log: String,
    ban_chat_log: String,
    police_high: String,
    joinChannels: {
        login: String,
        list: String,
        first: String
    },
    listMessage: String,
    panic_cahnnel: String,
    updgrade_log: String,
    police_kick: String,
    police_roles: Array,
    police_sectors: Array,
    paramedic_admin: String,
    paramedic_roles: Array,
    paramedic_log: String,
    paramedicUpdgradeLog: String,
    paramedic_kick: String,
    en3ashLog: String,
    gang_admin: String,
    real_estateLog: String,
    twitterLog: String,
    twitterPosts: String,
    deliveryLog: String
});

module.exports = model("guildBase", Database);
