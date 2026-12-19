const mongoose = require('mongoose')
require('dotenv').config()

mongoose.connect(process.env.MONGODB_CONNECTION_URL)
.then(()=> console.log('DB connected'))
.catch((err)=>console.log(err))

const UserSchema = new mongoose.Schema({
    username:String,
    password:String
})

const OrganisationSchema = new mongoose.Schema({
    title:String,
    description:String,
    members:[{type : mongoose.Schema.Types.ObjectId,ref:'users'}],
    admin: [{type : mongoose.Schema.Types.ObjectId,ref:'users'}]
})

const BoardSchema = new mongoose.Schema({
    title:String,
    description:String,
    members:Array,
    admin:mongoose.Types.ObjectId,
    org_id:mongoose.Types.ObjectId
})

const IssueSchema = new mongoose.Schema({
    title:String,
    description:String,
    status:String,
    user_id: mongoose.Types.ObjectId,
    board_id:mongoose.Types.ObjectId
})


const usersModel = mongoose.mongoose.model("users",UserSchema)
const orgsModel = mongoose.mongoose.model("orgs",OrganisationSchema)
const boardsModel = mongoose.mongoose.model("boards",BoardSchema)
const issuesModel = mongoose.mongoose.model("issues",IssueSchema)

module.exports = {
    usersModel,
    orgsModel,
    boardsModel,
    issuesModel
}