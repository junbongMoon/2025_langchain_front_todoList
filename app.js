// localStroage에 저장할 key 이름
const STORAGE_KEY = "todoListData";

// 할일 목록을 담을 배열
// 자바스크립트 배열 : 모든 데이터 타입을 다 담을 수 있다.
// 크기 가변
let todoList = [];

// 웹 문서가 로딩 되면
$(document).ready(function () {
  // localStroage에 저장된 데이터 불러오기
  loadTodos();

  // 로딩된 할일 목록을 화면에 출력
  renderTodos();

  // range 값 초기 숫자 표시
  $("#priorityValue").html($("#priorityRange").val());
  $("#importanceValue").html($("#importanceRange").val());

  // 우선순위 값 변경시 숫자 반영
  $("#priorityRange").change(function () {
    $("#priorityValue").html($("#priorityRange").val());
  });

  // 중요도 값 변경시 숫자반영
  $("#importanceRange").change(function () {
    $("#importanceValue").html($("#importanceRange").val());
  });

  // 할일 추가 버튼 클릭
  $("#addTodoBtn").click(function () {
    addTodo();
  });

  // 엔터키 입력으로 할일 추가
  $("#todoText").keydown(function (e) {
    if (e.keyCode === 13) {
      addTodo();
    }
  });

  // 완료/미완료 토글 버튼 (수정 버튼 클릭시)
  $(document).on("click", ".toggle-btn", function () {
    const id = Number($(this).data("id"));
    toggleTodo(id);
  });

  $(document).on("click", ".delete-btn", function () {
    const id = Number($(this).data("id"));
    deleteTodo(id);
  });
});

function toggleTodo(id) {
  // 완료 -> 미완료, 미완료 -> 완료로 수정하는 함수
  todoList = todoList.map(function (todo) {
    // id : 수정하려고 누른 할일의 id(data-id값)
    // todo.id 기존 배열에 저장되어 있는 할일 id
    if (todo.id === id) {
      // 수정하려는 할일 id를 찾았다면
      todo.completed = !todo.completed;
    }
    return todo;
  });

  saveTodos();
  renderTodos();
}

function deleteTodo(id) {
  todoList = todoList.filter(function (todo) {
    return todo.id !== id;
  });

  saveTodos();
  renderTodos();
}

// 할일 추가
function addTodo() {
  const text = $("#todoText").val().trim();
  const priority = Number($("#priorityValue").text());
  const importance = Number($("#importanceValue").text());

  if (text === "") {
    // 공백 입력 방지
    alert("할일 내용을 입력 하세요!");
    $("#todoText").focus();
    return; // if문 아래의 코드가 실행되지 않도록 함수 벗어나기
  }

  const newTodo = {
    id: Date.now(), // 할 일 고유번호(시간 : Date.now())
    text: text, // 할 일 내용
    priority: priority, // 우선 순위
    importance: importance, // 중요도
    completed: false, // 완료여부
    createAt: Date.now(), // 등록시간
  };

  // 할일을 배열에 추가
  todoList.push(newTodo);

  // 정렬 (우선순위 + 중요도)
  sortTodos();
  console.log(todoList);

  // localStroage에 저장
  saveTodos();

  // 화면에 출력
  renderTodos();

  // 입력값들 초기화
  $("#todoText").val("");
  $("#priorityRange").val(3);
  // 자동완
  $("#importanceRange").val(3);
  $("#priorityValue").html($("#priorityRange").val());
  $("#importanceValue").html($("#importanceRange").val());
  $("#todoText").focus();
}

// compareFn : 0이면 같다 판정.

// 반환값이 음수라면 a가 b보다 앞에 위치

// 반환값이 양수라면 b가 a보다 앞에 위치.

// 우리가 코드에서 b객체(뒤의 비교대상) 총합 - a객체(앞의 비교대상) 총합 totalB가 더 크다면 양수니까 a가 b보다 뒤로 정렬된다. 만약 더 작다면 a가 앞에 b가 뒤로 정렬된다.

// 2차 정렬 기준
// 두값이 다르다면 위에서 return되므로 같다면..?
// b.우선순위 - a.우선순위
// b우선순위가 a우선순위 보다 크다면? 양수가 나오므로 b가 앞에 a가 뒤로 간다.

// b우선순위가 a우선순위 보다 작다면? 음수가 나오므로 a가 앞에 b가 뒤로 간다.

// 마지막 정렬기준

// a의 만들어진 날짜 - b의 만들어진 날짜
// a의 만들어진 날짜값이 더 크다면? 양수 반환 b가 앞으로 가고 a가 뒤로 간다.
// a의 만들어진 날짜값이 더 작다면? 음수 반환 a가 앞으로 가고 b가 뒤로 간다.
function sortTodos() {
  todoList.sort(function (a, b) {
    // 정렬 기준이 되는 함수
    const totalA = a.priority + a.importance;
    const totalB = b.priority + b.importance;

    if (totalB != totalA) {
      // 총점이 다르다면
      return totalB - totalA; // 총점이 높은 순서대로 정렬
    }

    if (b.priority != a.priority) {
      // 우선순위가 다르면
      return b.priority - a.priority; // 우선순위가 높은 순서대로 정렬
    }

    return a.createAt - b.createAt; // 등록시간이 빠른 순서대로 정렬
  });

  // todoList.sort(function (a, b) {
  //   const totalA = a.priority + a.importance;
  //   const totalB = b.priority + b.importance;

  //   // 1. 총점이 높은 항목이 앞에 온다.
  //   if (totalA > totalB) {
  //     return -1;
  //   } else if (totalA < totalB) {
  //     return 1;
  //   }

  //   // 2. 총점이 같으면 우선순위가 높은 항목이 앞에 온다.
  //   if (a.priority > b.priority) {
  //     return -1;
  //   } else if (a.priority < b.priority) {
  //     return 1;
  //   }

  //   // 3. 총점과 우선순위가 모두 같으면 먼저 등록한 항목이 앞에 온다.
  //   if (a.createdAt < b.createdAt) {
  //     return -1;
  //   } else if (a.createdAt > b.createdAt) {
  //     return 1;
  //   }

  //   // 4. 완전히 같으면 순서를 바꾸지 않는다.
  //   return 0;
  // });
}

function saveTodos() {
  // todoList 배열을 localStroage에 저장
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todoList));
}

function loadTodos() {
  // localStroage에 저장했던 할일 목록(json문자열)을 로딩해와 객체배열로 변환해야 함.
  const savedTodos = localStorage.getItem(STORAGE_KEY); // 문자열을 반환

  if (savedTodos) {
    todoList = JSON.parse(savedTodos); // 객체배열로 변환
    sortTodos();
  }
}

function renderTodos() {
  // 할일 목록(todoList 배열)을 화면에 출력하는 함수
  const todoListTag = $("#todoList"); // 할일 목록을 출력할 ul태그
  todoListTag.empty(); // todoList 안의 모든 자식태그를 지운다.

  if (todoList.length === 0) {
    $("#emptyMessage").show();
    return;
  } else {
    $("#emptyMessage").hide();
  }

  // 실제 할일을 출력하는 부분
  todoList.forEach(function (todo) {
    const total = todo.priority + todo.importance;
    // 3항 연산자
    // 조건식 ? 조건식이 참일때 : 조건식이 거짓일때
    const textClass = todo.completed ? "completed-text" : "";

    // 할일의 완료/미완료 여부에 따라 badge의 색과 문자열을 다르게
    const statusBadge = todo.completed
      ? '<span class="badge bg-secondary">완료</span>'
      : '<span class="badge bg-success">미완료</span>';

    const toggleBtnText = todo.completed ? "미완료로 변경" : "완료로 변경";
    const toggleBtnClass = todo.completed
      ? "btn-warning"
      : "btn-outline-success";

    const html = `
      <li class="list-group-item todo-item d-flex justify-content-between align-items-start">
        <div class="flex-grow-1 me-3">
          <div class="fw-bold ${textClass}">${escapeHtml(todo.text)}</div>
          <div class="badge-box mt-2">
            <span class="badge bg-primary">우선순위: ${todo.priority}</span>
            <span class="badge bg-danger">중요도: ${todo.importance}</span>
            <span class="badge bg-dark">총점: ${total}</span>
            ${statusBadge}
          </div>
        </div>

        <div class="d-flex gap-2">
          <button class="btn btn-sm ${toggleBtnClass} toggle-btn" data-id="${todo.id}">
            ${toggleBtnText}
          </button>
          <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${todo.id}">
            삭제
          </button>
        </div>
      </li>
    `;

    todoListTag.append(html); // 하나의 할일을 ul태그에 출력(끝에 첨부)
  });

  // XSS 방지
  function escapeHtml(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
}
