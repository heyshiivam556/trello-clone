const addMembersToOrgBtn = document.getElementById('add-members-to-org-btn')
const organisationTitle = document.getElementById('organisation-title')
const userListSidebar = document.getElementsByClassName('user-list-sidebar')[0]

const organisationDetails = async ()=>{
    const URLparams = new URLSearchParams(window.location.search)
    const orgsId = URLparams.get('orgs_id')
    const res = await axios.get(`http://localhost:3000/api/organisation?orgs_id=${orgsId}`);
    console.log(res.data);
    const data = res.data


    organisationTitle.innerText = data.title

    let userListContent = ''
    data.userList.map((username)=>{
        userListContent += `<li>${username}</li>`
    })
    const ul = document.createElement('ul')
    ul.innerHTML = userListContent
    userListSidebar.append(ul)

    if(data.isAdmin){
        addMembersToOrgBtn.classList.remove('hidden')
    }


    
}
organisationDetails()



