/* seedUsers.js */
import mongoose from "mongoose";
import connectDB from "../config/db.conf.js";
import User from "../models/User.js";

const USERS = [
    {
        name: "Main_Admin_00",
        email: "main.admin00@cafecito-pos.com",
        password: "Temp@Main_2026",
        role: "main_admin",
        isActive: true
    },
    {
        name: "Admin_01",
        email: "admin01@cafecito-pos.com",
        password: "Temp@Admin_2026",
        role: "admin",
        isActive: true
    },
    {
        name: "Cashier_01",
        email: "cashier01@cafecito-pos.com",
        password: "Temp@Cash_2026",
        role: "cashier",
        isActive: true
    }
];

async function seedUsers() {
    await connectDB();

    console.log("\n🌱 Iniciando seed de usuarios...\n");
    
    await User.deleteMany({});

    console.log("🗑️ Usuarios eliminados");

    for (const user of USERS) {
        await User.create(user);
        console.log(`✅ Usuario creado: ${user.email}`);
    }

    console.log(`\n✅ ${USERS.length} usuarios creados:\n`);

    USERS.forEach(u => {
        console.log(` · ${u.name} | ${u.email} | ${u.role}`);
    });

    console.log("\n✨ Seed de usuarios completado.\n");

    await mongoose.disconnect();
    process.exit(0);
}

seedUsers().catch(err => {
    console.error("❌ Error en seedUsers:", err);
    process.exit(1);
});
/* end seedUsers.js */