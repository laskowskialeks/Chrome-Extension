const STORAGE_KEY = "myLeads"

let myLeads = []

function loadLeads() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY)
        return stored ? JSON.parse(stored) : []
    } catch {
        return []
    }
}

function saveLeads() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(myLeads))
}

function render(leads) {
    let listItems = ""
    for (let i = 0; i < leads.length; i++) {
        listItems += `
            <li>
                <a target="_blank" rel="noopener noreferrer" href="${leads[i]}">
                    <span class="lead-index">${String(i + 1).padStart(2, "0")}</span>
                    <span class="lead-url">${leads[i]}</span>
                </a>
            </li>
        `
    }

    const ulEl = document.getElementById("ul-el")
    ulEl.innerHTML = listItems

    const countEl = document.getElementById("leads-count")
    if (countEl) {
        countEl.textContent = leads.length
    }
}

function addLead(url) {
    if (!url) return

    myLeads.push(url)
    saveLeads()
    render(myLeads)
}

function getActiveTabUrl(callback) {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        if (tabs[0]?.url) {
            callback(tabs[0].url)
            return
        }

        chrome.tabs.query({ active: true, lastFocusedWindow: true }, function (focusedTabs) {
            callback(focusedTabs[0]?.url ?? "")
        })
    })
}

function init() {
    myLeads = loadLeads()
    render(myLeads)

    const inputEl = document.getElementById("input-el")
    const inputBtn = document.getElementById("input-btn")
    const tabBtn = document.getElementById("tab-btn")
    const deleteBtn = document.getElementById("delete-btn")

    inputBtn.addEventListener("click", function () {
        addLead(inputEl.value)
        inputEl.value = ""
    })

    tabBtn.addEventListener("click", function () {
        getActiveTabUrl(function (url) {
            addLead(url)
        })
    })

    deleteBtn.addEventListener("dblclick", function () {
        localStorage.removeItem(STORAGE_KEY)
        myLeads = []
        render(myLeads)
    })
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init)
} else {
    init()
}
