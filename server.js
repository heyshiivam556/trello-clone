const express = require('express')
const jwt = require('jsonwebtoken')
const {authorization} = require('./middleware')
const path = require('path')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const mongoose = require('mongoose')
const {usersModel,orgsModel,boardsModel,issuesModel} = require('./model')

const app = express()

app.use(express.json())
app.use(express.static(path.join(__dirname,'public')))
app.use(cors())
app.use(cookieParser())

// let USERS_ID = 2;
// let ORGS_ID = 1;
// let BOARDS_ID = 2;
// let ISSUES_ID = 1;


// users
// const USERS = [
//     {
//         id: 1,
//         username: 'shivam',
//         password: '1234'
//     }]

// // organisation
// const ORGS = [{
//     id:1,
//     title:'zomato',
//     description:'hello',
//     members:[],
//     admin:2
// }]

// // boards
// const BOARDS = [{
//     id: 1,
//     title: 'resolve customer support bug',
//     description: 'customers are getting wrong query solution',
//     members: [1, 2],
//     admin: 4,
//     org_id:3
// }]

// // issues
// const ISSUES = [{
//     id:1,
//     title:'first read the code',
//     description:'lorem 40 - a long description',
//     board_id:4,
//     status:'up_next'
// }]

// ---------------ROUTES----------------//





// use () instead of {} in the outer function to return auto
// const userExists = async (username) =>( // <--- These curly braces block the return
//     USERS.find((e)=>(
//         e.username === username
//     ))
// )

// mongo db
const userExists =async (usrnm) => await usersModel.findOne({username:usrnm})
    

//CREATE
app.post('/signup' ,async (req,res)=>{
    const username = req.body.username;
    const password = req.body.password;
    let user
    

    if(await userExists(username)){
        res.status(400).json({message:'User already exists, try other usernames!'})
    }else{
        user = await usersModel.create({
            username,
            password
        })
        res.json({message:'User registered successfully!'})
    }

    console.log(user);
    
})

app.post('/signin' ,async (req,res)=>{
    const username = req.body.username;
    const password = req.body.password; 

    const user = await userExists(username)

    if(!user){
       return res.status(403).json({message:'There is no user with these credentials'})
    }
    else{
        //check password
        if(user.password !== password){
           return res.status(400).json({message:'Incorrect password, try again!'})
        }
        // generate token
        const token = jwt.sign({
            userId:user._id
        },"this_is_secret_trello_key")
        
        res.cookie('token',token,{
            httpOnly:true
        })
        res.json({message:'signed In successfully'})
    }

})

app.post('/create-orgs',authorization , async (req,res)=>{
    const userId = req.userId;
    const title = req.body.title;
    const description = req.body.description
    const org = await orgsModel.create({
    title,
    description,
    members:[],
    admin:userId
    })
    res.json({message:'Organisation created successfully!',org})
})


app.post('/add-members-to-org',authorization , async (req,res)=>{
    const userId = req.userId;
    const orgs_id = req.body.orgs_id
    const member_username = req.body.username
    
    const organisation = await orgsModel.findOne({_id : orgs_id})
    const isAdmin = organisation && organisation.admin.toString() === userId
    
    if(!isAdmin){
        res.json({message:'You are not admin of this organisation!'})
        return
    }
    
    const member = await usersModel.findOne({username: member_username})
    if(!member) return res.json({msg:'No such user exists!'})
        
    const memberList = organisation.members.map((e)=>e.toString())
    const memberExists = memberList.find((e)=>e === member._id.toString())
    if(memberExists){
       return res.json({message:'member already in this organisation!'})
    }
    // try{
    // await orgsModel.updateOne({_id:orgs_id},{
    //     $push:{
    //         "members":member._id
    //     }}
    // )}catch(err){console.log(err)}

    organisation.members.push(member._id)
    await organisation.save()

    res.json({message:`${member_username} added to organisation successfully!`,member})
})

app.post('/create-board', authorization , async(req,res)=>{
    const userId = req.userId;
    const title = req.body.title;
    const description = req.body.description;

    

})

app.post('/create-issues' ,(req,res)=>{

})

//READ
app.get('/dashboard', authorization, async (req, res)=>{
    const userId = req.userId;
    
    const joined_orgs = await orgsModel.find({
        $or : [
            {members:userId},
            {admin:userId}
        ]
    })
    if(joined_orgs === 0 ){
        res.json({found:false,message:'No orgs Joined'})
    }
    
    
    const data = await Promise.all(joined_orgs.map(async (organ) => (
        {
            title: organ.title,
            description : organ.description,
            _id : organ._id,
            admin : await usersModel.find({_id:organ.admin}).select('-password'),
            isAdmin: organ.admin.toString() === userId ? true : false
        }
    )))
    
    res.json({found:true,data})
})


app.get('/api/organisation',authorization,async (req,res)=>{
    const userId = req.userId;
    const orgs_id = req.query.orgs_id // queries also converts into string
    
   const organisation = await orgsModel.findOne({_id :orgs_id})
    const isAdmin = organisation && organisation.admin.toString() === userId

    console.log(orgs_id,typeof(orgs_id),organisation, isAdmin)

    if(!organisation){
        res.json({message:'not an organisation!'})
        return
    }

   // mongo DB ||  way-1
    const userList = await Promise.all(organisation.members.map(async (id) => {
        let user = await usersModel.findOne({_id:id})
        return user.username
    }))

    res.json({
        title: organisation.title,
        description : organisation.description,
        userList: isAdmin?userList:'not an admin',
        isAdmin})

    // way - 2
    // const userList = await usersModel.find({_id : organisation.members}) // userList has all the member's object
    // members : userList.map(e => ({
    //           id : e._id,
    //           username : e.username
    //           }))

    
    // 1 -way
    // const userList = []

    //  organisation.members.forEach((e)=>{
    //     let user = USERS.find(user => user.id === e)
    //     userList.push({
    //         id:user.id,
    //         username:user.username
    //     })
    // })

    // 2-way
    // const userList = organisation.members.map(member_id => {
    //     const user = USERS.find( user => user.id === member_id )
    //     return{
    //         id :user.id,
    //         username: user.username
    //     }
    // })
    

    // res.json({...organisation,userList})
})
app.get('/boards',(req,res)=>{

})
app.get('/issues',(req,res)=>{

})

//PUT
app.put('/update-issues',(req,res)=>{

})

//DELETE
app.delete('/members',authorization, async (req,res)=>{
    const userId = req.userId;
    const member_id = req.headers.member_id;  //Express lowercases all header keys and converts to String
    const orgs_id = req.headers.orgs_id

    const organisation = await orgsModel.findOne({_id : orgs_id})
    const isAdmin = organisation && organisation.admin.toString() === userId   // or make userId(String) to ObjectId : new mongoose.Types.ObjectId(userId)
    
    if(!isAdmin){
        res.json({message:'You are not admin of this organisation!'})
        return
    }
    
    const member = await usersModel.findOne({_id: member_id})
    if(!member) return res.json({msg:'No such user exists!'})
        
    // const memberExists = organisation.members.find((e)=>{e.toString() === member_id})

    if(!organisation.members.includes(member._id)){
        res.json({message:'member is not in this organisation!'})
        return
    }
    
    await orgsModel.updateOne({_id:orgs_id},{
        $pull : {
            members:member._id
        }
    })

    res.json({message:` ${member.username} removed from organisation successfully!`})

})

app.get('/',(req,res)=>{
    res.sendFile(path.join(__dirname,'public','index.html'))
}) 
app.get('/organisation',(req,res)=>{
    res.sendFile(path.join(__dirname,'public','organisation.html'))
}) 


app.listen(3000)