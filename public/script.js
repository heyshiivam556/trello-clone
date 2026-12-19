
const usernameField = document.getElementById('username-field')
const passwordField = document.getElementById('password-field')
const authStatus = document.getElementById('auth-status')
const dashboard = document.getElementById('dashboard')
const joinedOrgs = document.getElementById('joined-orgs')

dashboard.classList.add('hidden')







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
        username : 'shivam',   //usernameField.value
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
    },1500)
    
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
        
        const orgs = data.joined_orgs;

        let orgContent = ''
        orgs.forEach((org)=>{
            orgContent += `<div class="card">
                    <h3 class="card-title">${org.title}</h3>
                    <p class="card-description">${org.description}</p>
                    <span class="card-admin">Beman Kumar</span>
                    <button id="${org._id}">Enter ></button>
                </div>`
        })
        dashboard.innerHTML = orgContent
        
    }catch(err){
        console.log(err);
        
    }
}


