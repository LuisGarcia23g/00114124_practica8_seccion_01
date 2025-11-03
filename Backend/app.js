import express from "express"
import cors from "cors"
import jwt from "jsonwebtoken"

import userRoutes from "./routes/user.routes.js"
import verifyToken from "./middlewares/verifyToken.js"
import { pool } from "./database.js"

const app = express()
const PORT = 5000
const JWT_SECRET = "your_jwt_secret"

app.use(cors())
app.use(express.json()) // ✅ más limpio

app.get("/", (req, res) => {
    res.send("Bienvenido a la API de usuarios 🧪")
})

app.post("/signin", async (req, res) => {
    const { email, password } = req.body

    try {
        const result = await pool.query(
            "SELECT * FROM users WHERE email = $1 LIMIT 1",
            [email]
        )

        const user = { id: 1, email }

        const token = jwt.sign(
            {
                id: user.id,
                name: user.name,
                email: user.email
            },
            JWT_SECRET,
            { expiresIn: '1h' }
        )
        res.status(200).json({ token })
    } catch (err) {
        res.status(500).json({ message: "Error en el servidor", error: err.message })
    }
})

// ✅ Ruta protegida solo si hay verifyToken
app.get("/protected", verifyToken, (req, res) => {
    res.json({
        message: "¡Has accedido a la ruta protegida!",
        user: req.user,
    })
})

// ✅ userRoutes sin filtro -> posibilidad de hacer POST /users sin token
app.use("/", userRoutes)

app.listen(PORT, () =>
    console.log(`🚀 Server running at http://localhost:${PORT}`)
)
