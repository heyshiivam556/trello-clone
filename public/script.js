
const usernameField = document.getElementById('username-field')
const passwordField = document.getElementById('password-field')
const authStatus = document.getElementById('auth-status')
const dashboard = document.getElementById('dashboard')
const joinedOrgs = document.getElementById('joined-orgs')
const createOrgsBtn = document.getElementById('show-create-orgs')
const createOrgModal = document.getElementsByClassName('create-org-modal')
const titleField = document.getElementById('title-field')
const descriptionField = document.getElementById('description-field')
const createOrgStatus = document.getElementById('create-org-status')

dashboard.classList.add('hidden')
createOrgModal[0].classList.add('hidden')






const signup = async () => {
    authStatus.innerHTML = ''

    try{
    const res = await axios.post('http://localhost:3000/signup',{
        username : usernameField.value,
        password : passwordField.value
    })
    const data = res.data;
    authStatus.innerHTML = data.message
    authStatus.classList.remove('failed')
    authStatus.classList.add('success')
    
}catch(err){
    authStatus.innerHTML = err.response.data.message;
    authStatus.classList.add('failed')
    authStatus.classList.remove('success')
}   
}

const signin = async () => {
    authStatus.innerHTML = ''
    try{
    const res = await axios.post('http://localhost:3000/signin',{
        username : 'bottle',   //usernameField.value
        password :  '1234'  //passwordField.value
    })
    const data = res.data;
    authStatus.innerHTML = data.message;

    authStatus.classList.remove('failed')
    authStatus.classList.add('success')

    setTimeout(()=>{
        const signInModal = document.querySelector('.signin-modal')
        // signInModal.style.display = 'none'
        signInModal.innerHTML = ""
        dashboard.classList.remove('hidden')
        showDashbard();
    },500)
    
    // window.location = '/'
}catch(err){
    authStatus.innerHTML = err.response.data.message;
    authStatus.classList.add('failed')
    authStatus.classList.remove('success')  
}
    
}
signin()
let orgCard = DocumentFragment
// dashboard 
const showDashbard = async () =>{
    try{
        const res = await axios.get('http://localhost:3000/dashboard')
        const data = res.data;
        console.log(data);
        
        const orgs = data.data;

        if(data.found){
            console.log(orgs[0]._id, typeof(orgs[0]._id));
            
        let orgContent = ''
        orgs.forEach((org)=>{
            //openOrgPage will run auto if not make it a string
            orgContent += `<div class="card ${org.isAdmin?'blue-card':''}">
                    <h3 class="card-title">${org.title}</h3>
                    <p class="card-description">${org.description}</p>
                    <span class="card-admin">${org.admin[0].username}</span>
                    <button onclick="openOrgPage('${org._id}')">Enter ></button> 
                </div>`
        })
        joinedOrgs.innerHTML = orgContent
    }else{

        joinedOrgs.innerHTML = data.message
    }
    }catch(err){
        console.log(err);
        
    }

}

const showOrgModal = ()=>{
    createOrgsBtn.classList.add('hidden')
     createOrgModal[0].classList.remove('hidden')

}

const createOrgs = async () => {
    joinedOrgs.innerHTML = ''
    console.log(titleField.value)
    console.log(descriptionField.value)
    const res = await axios.post('http://localhost:3000/create-orgs',
        {
            title: titleField.value,
            description:descriptionField.value
        }
    )
    createOrgStatus.innerText = res.data.message

    setTimeout(() => {
        createOrgModal[0].classList.add('hidden')
        window.location = `/organisation?orgs_id=${res._id}`
    }, 500);
}   

const openOrgPage = (id)=>{
    window.location= `http://localhost:3000/organisation?orgs_id=${id}`
    
    
}


