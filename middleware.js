const jwt = require('jsonwebtoken')

function authorization(req,res,next){
    const token= req.cookies?.token;

    const userId = jwt.verify(token,"this_is_secret_trello_key").userId

    if(!userId){
        res.json({message:'user is invalid'})
        return
    }
    
    req.userId = userId;
    next()

}
module.exports = {
    authorization
}
