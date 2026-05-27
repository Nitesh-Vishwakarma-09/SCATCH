const userModel = require("../models/user-model")
const bcrypt =require('bcrypt');
const jwt=require("jsonwebtoken")
const {generateToken} = require("../utils/generateToken");
const user = require("../../15th Script/models/user");

module.exports.registerUser= async function(req,res){
  try{
    let{email,fullname,password}=req.body;

    let user =await userModel.findOne({email: email})
    if(user) return res.status(401).send("You already have an account please login")

    bcrypt.genSalt(10,function(err,salt){
        bcrypt.hash(password,salt,async function(err,hash){
            if(err) return res.send(err.message)
            else {
                
        let user = await userModel.create({
        email,
        password : hash,
        fullname
    })
     
    let token = generateToken(user);
    res.cookie("token",token);
    res.send("User Created Successfully")


                 }
        })
    })

   
  }
  catch(err){
    console.log(err.message);
    
  };
}

module.exports.loginUser =async function(req,res){
  let{email,password} =req.body
 let user= await userModel.findOne({email:email})
 if(!user) return res.send("Email Or Password is Incorrect")

  bcrypt.compare(password,user.password,function(err,result){
    if(result){
      let token =generateToken(user)
      res.cookie("token",token)
      console.log(token)
      res.redirect("/shop")
    }
    else
      return res.send("Email Or Password is Incorrect")
  })
}

module.exports.logOut = function(req,res){

  res.clearCookie("token");
  res.redirect("/");
}