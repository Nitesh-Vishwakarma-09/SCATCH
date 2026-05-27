const express = require('express')
const router = express.Router();
const isLoggedin =require("../middlewares/isLoggedIn")
const productModel =require("../models/product-model")
const{ logOut }=require("../controllers/authController");
const userModel = require('../models/user-model');

router.get("/",function(req,res){
    let error = req.flash("error");
    res.render("index",{error})
})

router.get("/logout",logOut)

router.get("/shop", isLoggedin, async function(req,res){
    let products = await productModel.find()
    let success = req.flash("success")
    res.render("shop",{products,success})

})

router.get("/cart", isLoggedin, async function(req,res){
    let user = await userModel
    .findOne({email: req.user.email})
    .populate("cart")
     
    let totalMRP = 0;
    let totalDiscount = 0;
    let shippingFee = 20;


    user.cart.forEach(function(product){
         
        totalMRP += Number(product.price);

        totalDiscount += Number(product.discount);

    });

    let finalBill = totalMRP - totalDiscount + shippingFee;

  
    res.render("cart",{user,totalMRP,totalDiscount,shippingFee,finalBill})
  
})


router.get("/addtocart/:productid", isLoggedin, async function(req,res){
    let user = await userModel.findOne({email: req.user.email});
    user.cart.push(req.params.productid);
    await user.save();
    req.flash("success","Added To Cart")
    res.redirect("/shop")


})

router.get("/removefromcart/:productid", isLoggedin, async function(req,res){

    let user = await userModel.findOne({ email: req.user.email });

    user.cart = user.cart.filter(function(product){

        return product.toString() !== req.params.productid;

    });

    await user.save();

    res.redirect("/cart");

});

router.get("/account", isLoggedin, async function(req, res){

    let user = await userModel
    .findOne({ email: req.user.email })
    .populate("cart");

    res.render("account", { user });

});


module.exports =router;