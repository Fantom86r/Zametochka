// === ПОЛУЧЕНИЕ ЭЛЕМЕНТОВ DOM ===
const notesList = document.getElementById('notesList') // Контейнер для списка заметок
const searchField = document.getElementById('searchField') // Поле ввода поиска
const searchButton = document.getElementById('searchButton') // Кнопка поиска
const createNoteBtn = document.getElementById('createNoteBtn') // Кнопка создания новой заметки
const closePopup = document.getElementById('closePopup') // Кнопка закрытия модального окна
const categoriesMenu = document.getElementById('categoriesMenu') // Список категорий
const popupOverlay = document.getElementById("popupOverlay") // Фон модального окна
const titleInput = document.getElementById("titleInput") // Поле ввода заголовка
const categorySelect = document.getElementById("categorySelect") // Выпадающий список категорий
const saveButton = document.getElementById("saveButton") // Кнопка сохранения
const editForm = document.getElementById('editForm') // Форма редактирования

// === ПЕРЕМЕННЫЕ ПРИЛОЖЕНИЯ ===
let deleteBtn = null // Переменная для кнопки удаления (создается динамически)
let selectedCategory = 1 // ID активной категории (1 = "Все")
let currentEditItem = null // Текущая редактируемая заметка (null = новая заметка)
let maxNoteId = null // Максимальный ID для создания новых заметок

// === МАССИВ КАТЕГОРИЙ ===
const noteCategories = [
    { id:1, name:'Все' },    // Категория "Все" (показывает все заметки)
    { id:2, name:'Идея' },   // Категория для идей
    { id:3, name:'Личное' }, // Личные заметки
    { id:4, name:'Работа' }  // Рабочие заметки
]

// === ЗАГРУЗКА ДАННЫХ ===
const notesData = loadNotes() // Загружаем заметки из localStorage

// === ОБРАБОТЧИК ПОИСКА ПО ENTER ===
searchField.addEventListener('keydown', function(event) {
    if (event.key === 'Enter' || event.keyCode === 13) { // Если нажата клавиша Enter
        event.preventDefault(); // Отменяем стандартное поведение
        searchButton.click(); // Имитируем клик по кнопке поиска
    }
});

// === ФУНКЦИИ РАБОТЫ С ДАННЫМИ ===

// Находит максимальный ID среди всех заметок
function getMaxId(){
    let max = 0 // Начальное значение
    for (let note of notesData){ // Перебираем все заметки
        if (note.id > max){ // Если ID текущей заметки больше максимального
            max = note.id // Обновляем максимальное значение
        }
    }
    return max // Возвращаем найденный максимум
}

// Загружает заметки из localStorage
function loadNotes(){
    const savedData = localStorage.getItem('notesData') // Получаем данные по ключу
    if (savedData === null){ // Если данных нет
        return[] // Возвращаем пустой массив
    }
    return JSON.parse(savedData) // Преобразуем JSON строку в объект JavaScript
}

// Сохраняет заметки в localStorage
function saveToStorage(){
    localStorage.setItem('notesData', JSON.stringify(notesData)) // Преобразуем объект в JSON и сохраняем
}

// === ФУНКЦИИ СОЗДАНИЯ ЭЛЕМЕНТОВ ===

// Создает элемент категории для меню
function createCategoryElement(category){
    const element = document.createElement('li') // Создаем элемент списка
    element.classList.add('category-option') // Добавляем CSS класс
    element.innerText = category.name // Устанавливаем текст категории
    element.dataset.id = category.id // Сохраняем ID в data-атрибут
    
    // Добавляем обработчик клика для категории
    element.addEventListener("click",() =>{
        selectedCategory = category.id // Устанавливаем выбранную категорию
        updateCategorySelection() // Обновляем выделение категорий
        updateDisplay() // Обновляем отображение заметок
    })
    
    return element // Возвращаем созданный элемент
}

// Обновляет выделение активной категории
function updateCategorySelection() {
    // Находим все элементы категорий
    const categoryElements = document.querySelectorAll('.category-option')
    // Для каждой категории проверяем, активна ли она
    categoryElements.forEach(item => {
        // Добавляем класс 'active', если ID совпадает с выбранной категорией
        item.classList.toggle('active', parseInt(item.dataset.id) === selectedCategory)
    })
}

// Создает карточку заметки
function createNoteElement(note){
    const element = document.createElement('div') // Создаем div для заметки
    element.classList.add("note-item") // Добавляем CSS класс

    // Создаем элемент заголовка
    const title = document.createElement('span')
    title.innerText = note.title // Устанавливаем текст заголовка
    title.classList.add("note-title") // Добавляем CSS класс

    // Создаем элемент даты
    const date = document.createElement('span')
    date.classList.add("note-date") // Добавляем CSS класс
    date.innerText = note.updateDate // Используем дату из заметки

    // Создаем элемент категории
    const category = document.createElement('span')
    category.classList.add("note-category") // Добавляем CSS класс
    // Находим название категории по ID
    category.innerText = noteCategories.find((cat) => cat.id === note.category).name
    
    // Добавляем все элементы в карточку
    element.appendChild(title)
    element.appendChild(date)
    element.appendChild(category)

    // Обработчик клика для редактирования
    element.addEventListener('click',()=>{
        currentEditItem = note // Устанавливаем текущую редактируемую заметку
        openEditPopup() // Открываем окно редактирования
    })
    return element // Возвращаем созданную карточку
}

// Фильтрует заметки по поисковому запросу
function getFilteredNotes(searchText){
    const filteredNotes =  notesData.filter((note) => {
        // Ищем заметки, заголовок которых содержит поисковый текст (без учета регистра)
        return note.title.toLowerCase().includes(searchText.toLowerCase())
    })
    return filteredNotes // Возвращает отфильтрованный массив
}

// Отображает список категорий в меню
function renderCategories(){
    for(let category of noteCategories){ // Перебираем все категории
        const element = createCategoryElement(category) // Создаем элемент категории
        categoriesMenu.appendChild(element) // Добавляем элемент в меню
    }
}

// Обновляет отображение списка заметок
function updateDisplay(){
    notesList.innerHTML='' // Очищаем контейнер заметок
    let filtered = getFilteredNotes(searchField.value) // Фильтруем заметки по поиску

    // Дополнительная фильтрация по категории (если выбрана не "Все")
    if (selectedCategory !== 1){
        filtered = filtered.filter(note => note.category === selectedCategory)
    }

    // Если заметок нет - показываем сообщение
    if(filtered.length === 0){
        notesList.innerText = 'Заметки не найдены'
        return // Выходим из функции
    }

    // Добавляем все отфильтрованные заметки в контейнер
    for (let note of filtered){
        const element = createNoteElement(note) // Создаем элемент заметки
        notesList.appendChild(element) // Добавляем в контейнер
    }
}

// Удаляет заметку по ID
function deleteNote(id){
    const index = notesData.findIndex(note => note.id === id) // Находим индекс заметки
    notesData.splice(index,1) // Удаляем заметку из массива
    saveToStorage() // Сохраняем изменения
    closeEditPopup() // Закрываем окно редактирования
    updateDisplay() // Обновляем отображение
}

// Открывает окно редактирования
function openEditPopup(){
    popupOverlay.classList.add("popup-open") // Показываем модальное окно
    titleInput.value = currentEditItem.title || '' // Заполняем поле заголовка (или пустую строку если undefined)
    
    // Очищаем и заполняем выпадающий список категорий
    categorySelect.innerHTML = ''
    for (let category of noteCategories){
        // Пропускаем категорию "Все" так как она только для фильтрации
        if (category.id !== 1) {
            const option = document.createElement('option') // Создаем option
            option.value = category.id // Устанавливаем значение
            option.innerText = category.name // Устанавливаем текст
            // Если редактируем существующую заметку, выбираем её категорию
            if (currentEditItem.category === category.id) {
                option.selected = true
            }
            categorySelect.appendChild(option) // Добавляем в select
        }
    }
    
    // Если редактируем существующую заметку - добавляем кнопку удаления
    if (currentEditItem && currentEditItem.id){
        deleteBtn = document.createElement('button') // Создаем кнопку
        deleteBtn.classList.add('save-btn') // Добавляем CSS класс
        deleteBtn.style.background = '#dc3545' // Красный цвет
        deleteBtn.innerText = 'Удалить' // Текст кнопки
        deleteBtn.type = 'button' // Указываем тип кнопки (не submit)
        deleteBtn.addEventListener('click',(e) => { // Обработчик клика
            e.preventDefault() // Отменяем отправку формы
            deleteNote(currentEditItem.id) // Вызываем функцию удаления
        })
        editForm.appendChild(deleteBtn) // Добавляем кнопку в форму
    }
}

// Закрывает окно редактирования
function closeEditPopup(){
    popupOverlay.classList.remove("popup-open") // Скрываем модальное окно
    categorySelect.innerHTML = "" // Очищаем список категорий
    currentEditItem = null // Сбрасываем текущую заметку
    if(deleteBtn !== null) { // Если кнопка удаления существует
        deleteBtn.remove() // Удаляем её из DOM
        deleteBtn = null // Сбрасываем переменную
    }
}

// Сохраняет заметку (создает новую или обновляет существующую)
function saveNote(){
    if(!currentEditItem){ // Если нет текущей заметки
        closeEditPopup() // Закрываем окно
        return // Выходим из функции
    }

    const titleValue = titleInput.value.trim() // Получаем и очищаем заголовок
    const categoryValue = +categorySelect.value // Получаем выбранную категорию (преобразуем в число)

    // Проверяем, что заголовок не пустой
    if (!titleValue) {
        alert('Введите заголовок заметки') // Показываем сообщение
        return // Выходим из функции
    }

    // Если создаем новую заметку
    if(!currentEditItem.id){
        notesData.unshift({ // Добавляем в начало массива
            id: ++maxNoteId, // Новый ID (увеличиваем максимальный)
            title: titleValue, // Заголовок из поля ввода
            category: categoryValue, // Категория
            updateDate: new Date().toLocaleDateString('ru-RU') // Текущая дата
        })
    } else {
        // Если редактируем существующую заметку
        const note = notesData.find(n => n.id === currentEditItem.id) // Находим заметку
        if (note) {
            note.title = titleValue // Обновляем заголовок
            note.category = categoryValue // Обновляем категорию
            note.updateDate = new Date().toLocaleDateString('ru-RU') // Обновляем дату
        }
    }
    
    saveToStorage() // Сохраняем изменения
    updateDisplay() // Обновляем отображение
    closeEditPopup() // Закрываем окно
}

// === ИНИЦИАЛИЗАЦИЯ ПРИЛОЖЕНИЯ ===
function initializeApp(){
    maxNoteId = getMaxId() // Устанавливаем максимальный ID
    renderCategories() // Отображаем категории
    updateCategorySelection() // Устанавливаем выделение для категории "Все"
    updateDisplay() // Отображаем заметки
    
    // Обработчик клика по кнопке поиска
    searchButton.addEventListener('click', updateDisplay)
    
    // Обработчик создания новой заметки
    createNoteBtn.addEventListener('click',()=>{
        currentEditItem = { // Создаем объект новой заметки
            id: null, // ID будет установлен при сохранении
            title: '', // Пустой заголовок
            category: 2, // Категория по умолчанию (Идея)
            updateDate: new Date().toLocaleDateString('ru-RU') // Текущая дата
        }
        openEditPopup() // Открываем окно редактирования
    })
    
    // Обработчик закрытия модального окна
    closePopup.addEventListener('click', closeEditPopup)
    
    // Обработчик клика по фону модального окна (тоже закрывает)
    popupOverlay.addEventListener('click', (e) => {
        if (e.target === popupOverlay) { // Если кликнули именно по фону, а не по окну
            closeEditPopup() // Закрываем окно
        }
    })
    
    // Обработчик сохранения формы
    saveButton.addEventListener('click',(e)=>{
        e.preventDefault() // Отменяем стандартную отправку формы
        saveNote() // Вызываем функцию сохранения
    })
}

// ЗАПУСК ПРИЛОЖЕНИЯ
initializeApp() // Вызываем функцию инициализации