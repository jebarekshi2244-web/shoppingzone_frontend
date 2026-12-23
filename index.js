const express=require('express')
const cors=require('cors')
const mongoose=require('mongoose')
const dotenv=require('dotenv')

dotenv.config();
const dns=require('dns');
// const { default: Category } = require('../frontend/src/Pages/Category');
dns.setServers(['8.8.8.8','1.1.1.1'])

const app =express();

app.use(cors())
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
.then(()=>{
    console.log('connected to db')
})
.catch(err=>console.log(err))


const ProductSchema=new mongoose.Schema({
    name:String,
    category:String,
    price:String,
    discountedPrice:String,
    offerPercentage:String,
    ratings:Number,
    image:String,
    description:String,
    stock:String
})
const Product=mongoose.model('Product',ProductSchema)
app.post("/addProduct",async(req,res)=>{
    const Prod=await Product.create(req.body);
    res.json({success:true,data:Prod})
})

app.get('/addProduct',async(req,res)=>{
    const prod=await Product.find()
    res.json(prod)
})

const OrderSchema = new mongoose.Schema({
  OrderId: Number,
  ProductName: String,
  OrderPrice: String,
  ProductImage: String,
  Status: String,
  customerName: String,
  phone: String,
  address: String,
  payment: String,
});

const Order = mongoose.model("Order", OrderSchema);



app.post("/orders", async (req, res) => {
  try {
    const order = await Order.create(req.body);
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/orders", async (req, res) => {
  try {
    const orders = await Order.find().sort({ _id: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => console.log(`Server running on port ${PORT}`));

app.delete("/addProduct/:id", async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

app.put("/addProduct/:id", async (req, res) => {
  const updated = await Product.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );
  res.json(updated);
});

app.delete("/orders/:id", async (req, res) => {
    try {
        const deletedOrder = await Order.findByIdAndDelete(req.params.id);

        if (!deletedOrder) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.status(200).json({
            message: "Order deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

const User = require("./models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// USER REGISTER

app.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            role: "user"
        });

        res.status(201).json({
            message: "Registration successful"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// USER LOGIN

app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Login successful",
            token,
            role: user.role,
            name: user.name
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});