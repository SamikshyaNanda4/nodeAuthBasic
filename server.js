import express from "express"
import dotenv from "dotenv"
import jwt from "jsonwebtoken"

dotenv.config()

//most important use case for middleware is authentication

const app = express()
const jwt_sec = process.env.JWT_SECRET
console.log(jwt_sec)

const users = []

app.use(express.json())

//middleware function 
//ideally middleware should pass verifiedToken to the next handler
//I mean transfer the username value upon verification to the next function
const auth = (req,res,next) => {
    const token = req.headers.token;
    const verifiedToken = jwt.verify(token, jwt_sec);
    if (verifiedToken.username) {
        req.username = verifiedToken.username;
        next()
    } else {
        res.json({
            success: false,
            message:"Failed to find your credentials. Please sign in if not yet done!."
        })
    }
}

app.post("/signup", function (req, res) {
    const username = req.body.username;
    const password = req.body.password;

    for (let i = 0; i < users.length; i++){
        if (username == users[i].username) {
            console.log("User with username->"+username+" failed to be created.")
            res.status(403).send({
                message: "Username already exists. Try different username.",
                success:false
            })
            return;

        }
    }
    users.push({
        username: username,
        password:password
    })

    res.json({
        message: "Successfully created new user",
        success:true
    })

    console.log("User with username->"+username+" got created.")

})

app.post("/signin", function (req, res) {

    const username = req.body.username;
    const password = req.body.password;

    console.log("------------------------------")
    console.log("Request came for username: " + username)
    console.log("Request came with password: " + password)
    console.log("------------------------------")

    let foundUser = null;

    for (let i = 0; i < users.length; i++){
        if (users[i].username === username && users[i].password === password){
            foundUser = users[i];
            break; // Exit loop once user is found
        }
    }

    if (foundUser) {
        const token = jwt.sign({
            username: username
        }, jwt_sec) // Convert their username into a jwt token here
        res.setHeader("token",token)
        res.json({
            token: token,
            success: true
        })
    } else {
        res.status(403).send({
            message: "Invalid Username or password",
            success: false
        })
    }

})
    
app.get("/me", auth, function (req, res) {
    // const token = req.headers.token;
    // const decodeInfo = jwt.verify(token, jwt_sec); //json object {username:"Sami"} converting the jwt over to the username

    const username = req.username;  //because I signed it as an object with a key called username

    console.log(username, " User name");       

    let foundUser = null;
    for (let i = 0; i < users.length; i++){
        if (users[i].username === username) {
            foundUser=users[i]
        }
    }

    if (foundUser) {
        res.json({
            username: foundUser.username,
            password: foundUser.password,
            success:true
        })
    } else {
        res.status(403).json({
            message: "invalid token",
            success:false
        })
    }

})

app.listen(3002, () => {
    console.log("Listening on PORT 3002")
})