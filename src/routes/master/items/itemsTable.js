import { CommonTable } from '../../../lib/components/commonTabulator/commonTable.js';
import { icon, closeBtn, trashCell, loadingHTML, ensureUiStyles } from '../../../lib/components/commonTabulator/ui.js';
import { createCodeEditor, createCodeFormatter } from '../../../lib/components/commonTabulator/codeEditor.js';

// 품목 테이블 클래스 (CommonTable 상속)
export class ItemsTable extends CommonTable {
  constructor() {
    super();
    console.log('ItemsTable constructor called');

    // 검색 필터 데이터
    this.searchData = {
      itemGrpCode: '',
      itemCode: '',
      itemName: ''
    };

    // 테이블 필드 설정
    const tableFields = [
      // { field: "select", title: "선택", width: 60, formatter: "tickCross", editor: true, headerSort: false },
      { field: "code", title: "품목코드", width: 150, editor: "input",
        validation: [{ type: 'required' }] },
      { field: "name", title: "품목명", width: 200, editor: "input",
        validation: [{ type: 'required' }] },
      { field: "category", title: "카테고리", width: 150,
        editor: createCodeEditor('HERBER_KIND'),
        formatter: createCodeFormatter('HERBER_KIND'),
        // validation: [{ type: 'required' }]
      },
      { field: "unit", title: "단위", width: 100,
        editor: createCodeEditor('UNIT'),
        formatter: createCodeFormatter('UNIT'),
        validation: [{ type: 'required' }] },
      { field: "max_use_period", title: "최대사용기간(일)", width: 150, editor: "number", hozAlign: "right",
        editorParams: { min: 0, step: 1, selectContents: true },
        validator: ["integer", "min:0"],
        formatter: (cell) => {
          const value = cell.getValue();
          if (value === null || value === undefined || value === '') return '';
          return Math.floor(Number(value)).toLocaleString();
        }
      },
      { field: "safety_stock", title: "안전재고", width: 120, editor: "number", hozAlign: "right",
        editorParams: { min: 0, step: 1, selectContents: true },
        validator: ["integer", "min:0"],
        formatter: (cell) => {
          const value = cell.getValue();
          if (value === null || value === undefined || value === '') return '';
          return Math.floor(Number(value)).toLocaleString();
        }
      },
      { field: "remark", title: "비고", width: 200, editor: "input" },
      // { field: "isAlert", title: "알림", width: 80, formatter: "tickCross", editor: true, hozAlign: "center" },
      // { field: "isActive", title: "활성", width: 80, formatter: "tickCross", editor: true, hozAlign: "center" },
      { field: "Del_Check", title: "삭제", frozen: true, width: 70,
        formatter: (cell) => {
            return trashCell();
          // return '<i class="fas fa-trash text-red-500 cursor-pointer"></i>';
        },
      },
    ];
    
    // 테이블 설정
    // console.log('Setting table fields:', tableFields);
    this.setFields(tableFields);
    // console.log('Setting table selector: itemsTable');
    this.setTbSelectorId('itemsTable');
    this.setUniCD(['code']); // 고유키 설정
    this.setTableName('품목관리');

    // 품명 기준 정렬 설정
    this.setCtbSetting({
      initialSort: [
        { column: "name", dir: "asc" }
      ]
    });

    this.setTableBuilt();
    console.log('Table configuration completed');

    // AJAX 설정
    this.setAjaxUrl('/api/stock-base');

    // 필터 셀렉터 설정
    this.setFilterSelector('[data-filter]');
  }
  
  // 기본 품목 데이터 생성
  getDefaultRowData() {
    return {
      code: '',
      name: '',
      category: '',
      unit: 'EA',
      max_use_period: null,
      safety_stock: 0,
      remark: '',
      isAlert: false,
      isActive: true
    };
  }

  // 행 추가
  addRow() {
    console.log('ItemsTable addRow called');
    const defaultData = this.getDefaultRowData();
    super.addRow(defaultData);
    console.log('ItemsTable addRow completed');
  }
  
  // 데이터 저장
  saveData() {
    this.putData();
  }
  
  // 검색 데이터 업데이트
  updateSearchData(field, value) {
    this.searchData[field] = value;
  }

  // 검색 데이터 가져오기
  getSearchData() {
    return this.searchData;
  }

  // 검색 실행
  search() {
    this.getMainList();
  }

  // 카테고리 검색 모달
  async openSearchCategoryModal() {
    // 모달이 이미 열려있으면 무시
    if (document.getElementById('searchCategoryModal')) {
      return;
    }

    // 모달 HTML 생성
    const modalHTML = `
      <div id="searchCategoryModal" class="ck-overlay">
        <div class="ck-modal" style="width: 672px;" role="dialog" aria-modal="true">
          <div class="ck-modal-head">
            <h3>카테고리 검색</h3>
            ${closeBtn('closeSearchCategoryModal')}
          </div>
          <div class="ck-modal-body">
              <div id="searchCategoryTableContainer" class="ck-list-wrap" style="height: 400px;">
                ${loadingHTML('카테고리 목록을 불러오는 중...')}
              </div>
          </div>
        </div>
      </div>
    `;

    // 모달을 DOM에 추가
    ensureUiStyles();
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // 닫기 버튼 이벤트
    const closeModal = () => {
      const modal = document.getElementById('searchCategoryModal');
      if (modal) {
        modal.remove();
      }
    };

    document.getElementById('closeSearchCategoryModal').addEventListener('click', closeModal);
    document.getElementById('searchCategoryModal').addEventListener('click', (e) => {
      if (e.target.id === 'searchCategoryModal') {
        closeModal();
      }
    });

    try {
      // 카테고리 목록 가져오기 (HERBER_KIND 기초코드)
      const response = await fetch('/api/code-detail/HERBER_KIND', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      const categories = await response.json();

      // 테이블 HTML 생성
      let tableHTML = `
        <table class="ck-list">
          <thead>
            <tr>
              <th>코드</th>
              <th>카테고리명</th>
              <th>선택</th>
            </tr>
          </thead>
          <tbody>
      `;

      categories.forEach(category => {
        tableHTML += `
          <tr>
            <td>${category.code || ''}</td>
            <td>${category.code_name || ''}</td>
            <td>
              <button type="button" class="select-search-category btn btn-sm btn-outline"
                      data-code="${category.code}">
                선택
              </button>
            </td>
          </tr>
        `;
      });

      tableHTML += '</tbody></table>';

      // 테이블 표시
      document.getElementById('searchCategoryTableContainer').innerHTML = tableHTML;

      // 선택 버튼 이벤트
      document.querySelectorAll('.select-search-category').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const code = e.target.dataset.code;

          // 검색 데이터에 설정
          this.updateSearchData('itemGrpCode', code);

          // 입력 필드에 값 표시
          const itemGrpInput = document.querySelector('[data-name="ITEM_GRP_CD"]');
          if (itemGrpInput) itemGrpInput.value = code;

          closeModal();
        });
      });

    } catch (error) {
      console.error('카테고리 목록 조회 실패:', error);
      document.getElementById('searchCategoryTableContainer').innerHTML = `
        <div class="ck-error-msg">
          카테고리 목록을 불러오는데 실패했습니다.
        </div>
      `;
    }
  }

  // 품목 검색 모달 (검색 필터용)
  async openSearchItemModal() {
    // 모달이 이미 열려있으면 무시
    if (document.getElementById('searchItemModal')) {
      return;
    }

    // 모달 HTML 생성
    const modalHTML = `
      <div id="searchItemModal" class="ck-overlay">
        <div class="ck-modal" style="width: 896px;" role="dialog" aria-modal="true">
          <div class="ck-modal-head">
            <h3>품목 검색</h3>
            ${closeBtn('closeSearchItemModal')}
          </div>
          <div class="ck-modal-body">
              <div class="mb-3">
                <input
                  type="text"
                  id="searchItemNameFilter"
                  placeholder="품명으로 검색..."
                  class="input"
                />
              </div>
              <div id="searchItemTableContainer" class="ck-list-wrap" style="height: 400px;">
                ${loadingHTML('품목 목록을 불러오는 중...')}
              </div>
          </div>
        </div>
      </div>
    `;

    // 모달을 DOM에 추가
    ensureUiStyles();
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // 닫기 버튼 이벤트
    const closeModal = () => {
      const modal = document.getElementById('searchItemModal');
      if (modal) {
        modal.remove();
      }
    };

    document.getElementById('closeSearchItemModal').addEventListener('click', closeModal);
    document.getElementById('searchItemModal').addEventListener('click', (e) => {
      if (e.target.id === 'searchItemModal') {
        closeModal();
      }
    });

    try {
      // 품목 목록 가져오기
      const response = await fetch('/api/stock-base', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });

      let items = await response.json();

      // 품명 기준 가나다순 정렬
      items.sort((a, b) => {
        const nameA = a.name || '';
        const nameB = b.name || '';
        return nameA.localeCompare(nameB, 'ko-KR');
      });

      // 테이블 렌더링 함수
      const renderTable = (filteredItems) => {
        let tableHTML = `
          <table class="ck-list">
            <thead>
              <tr>
                <th>품목코드</th>
                <th>품목명</th>
                <th>카테고리</th>
                <th>단위</th>
                <th>선택</th>
              </tr>
            </thead>
            <tbody>
        `;

        filteredItems.forEach(item => {
          tableHTML += `
            <tr>
              <td>${item.code || ''}</td>
              <td>${item.name || ''}</td>
              <td>${item.category || ''}</td>
              <td>${item.unit || ''}</td>
              <td>
                <button type="button" class="select-search-item btn btn-sm btn-outline"
                        data-code="${item.code}"
                        data-name="${item.name}">
                  선택
                </button>
              </td>
            </tr>
          `;
        });

        tableHTML += '</tbody></table>';
        return tableHTML;
      };

      // 초기 테이블 표시
      document.getElementById('searchItemTableContainer').innerHTML = renderTable(items);

      // 필터 이벤트 등록
      const filterInput = document.getElementById('searchItemNameFilter');
      filterInput.addEventListener('input', (e) => {
        const filterText = e.target.value.toLowerCase();
        const filteredItems = items.filter(item => {
          const itemName = (item.name || '').toLowerCase();
          return itemName.includes(filterText);
        });
        document.getElementById('searchItemTableContainer').innerHTML = renderTable(filteredItems);

        // 필터링 후 선택 버튼 이벤트 재등록
        attachSelectButtons();
      });

      // 선택 버튼 이벤트 등록 함수
      const attachSelectButtons = () => {
        document.querySelectorAll('.select-search-item').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const code = e.target.dataset.code;
            const name = e.target.dataset.name;

            // 검색 데이터에 설정
            this.updateSearchData('itemCode', code);
            this.updateSearchData('itemName', name);

            // 입력 필드에 값 표시
            const itemCodeInput = document.querySelector('[data-name="ITEM_CD"]');
            const itemNameInput = document.querySelector('[data-name="ITEM_NM"]');
            if (itemCodeInput) itemCodeInput.value = code;
            if (itemNameInput) itemNameInput.value = name;

            closeModal();
          });
        });
      };

      // 초기 선택 버튼 이벤트 등록
      attachSelectButtons();

    } catch (error) {
      console.error('품목 목록 조회 실패:', error);
      document.getElementById('searchItemTableContainer').innerHTML = `
        <div class="ck-error-msg">
          품목 목록을 불러오는데 실패했습니다.
        </div>
      `;
    }
  }
}