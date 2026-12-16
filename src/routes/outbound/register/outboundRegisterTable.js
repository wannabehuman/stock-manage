import { CommonTable } from '../../../lib/components/commonTabulator/commonTable.js';
import { icon, closeBtn, trashCell, loadingHTML, ensureUiStyles } from '../../../lib/components/commonTabulator/ui.js';
import { createCodeEditor, createCodeFormatter } from '../../../lib/components/commonTabulator/codeEditor.js';

// 입고등록 테이블 클래스 (CommonTable 상속)
export class OutboundRegisterTable extends CommonTable {
  constructor() {
    super();
    console.log('OutboundRegisterTable constructor called');
    
    // 검색 필터 데이터
    this.searchData = {
      startDate: '',
      endDate: '',
      itemCode: '',
      itemName: ''
    };
    
    // 테이블 필드 설정
    const tableFields = [
      // { field: "select", title: "선택", width: 60, formatter: "tickCross", editor: true, headerSort: false },
      { field: "inbound_no", title: "입고번호", width: 120, editor: false },
      { field: "stock_code", title: "품목코드", width: 120,
        validation: [{ type: 'required' }],
        editable: (cell) => {
          const rowData = cell.getRow().getData();
          return rowData.ROW_STATUS === 'I'; // 신규 행만 수정 가능
        },
        cellClick: (e, cell) => {
          const rowData = cell.getRow().getData();
          if (rowData.ROW_STATUS === 'I') {
            this.openItemModal(cell);
          }
        },
        formatter: (cell) => {
          const value = cell.getValue();
          return value || '<span style="color: var(--text-3);">클릭하여 품목 선택</span>';
        }
      },
      { field: "stock_name", title: "품목명", width: 150, editor: false },
      { field: "inbound_date", title: "입고일자", width: 120, editor: false,
        formatter: (cell) => {
          const value = cell.getValue();
          if (!value) return '';
          const date = value instanceof Date ? value : new Date(value);
          if (isNaN(date.getTime())) return value;
          return date.toISOString().split('T')[0];
        }
      },
      { field: "preparation_date", title: "조제일자", width: 120, editor: false,
        formatter: (cell) => {
          const value = cell.getValue();
          if (!value) return '';
          const date = value instanceof Date ? value : new Date(value);
          if (isNaN(date.getTime())) return value;
          return date.toISOString().split('T')[0];
        }
      },
      { field: "io_date", title: "출고일자", width: 120, editor: "date",
        validation: [{ type: 'required' }],
        editable: (cell) => {
          const rowData = cell.getRow().getData();
          return rowData.ROW_STATUS === 'I'; // 신규 행만 수정 가능
        },
        formatter: (cell) => {
          const value = cell.getValue();
          if (!value) return '';
          const date = value instanceof Date ? value : new Date(value);
          if (isNaN(date.getTime())) return value;
          return date.toISOString().split('T')[0];
        }
      },
      { field: "quantity", title: "수량", width: 100, editor: "number", hozAlign: "right",
        editorParams: { min: 0, step: 1, selectContents: true },
        validator: ["required", "integer", "min:0"],
        formatter: (cell) => {
          const value = cell.getValue();
          if (value === null || value === undefined || value === '') return '';
          return Math.floor(Number(value)).toLocaleString();
        }
      },
      { field: "unit", title: "단위", width: 100,
        editor: createCodeEditor('UNIT'),
        formatter: createCodeFormatter('UNIT'),
        validation: [{ type: 'required' }]
      },
      { field: "remark", title: "비고", width: 200, editor: "input" },
      { field: "created_by_name", title: "등록자", width: 100, editor: false },
      { field: "updated_by_name", title: "수정자", width: 100, editor: false },
      { field: "Del_Check", title: "삭제", frozen: true, width: 70,
        formatter: (cell) => {
          return trashCell();
        }
      },
    ];
    
    // 테이블 설정
    console.log('Setting table fields:', tableFields);
    this.setFields(tableFields);
    console.log('Setting table selector: outboundTable');
    this.setTbSelectorId('outboundTable');
    this.setUniCD(['id']); // 고유키 설정
    this.setTableName('출고등록');

    // 출고일자 기준 정렬 설정 (내림차순 - 최신순) 및 레이아웃
    this.setCtbSetting({
      layout: "fitData", // 컬럼 너비 유지하고 가로 스크롤 생성
      height: "100%", // 명시적 높이 설정
      initialSort: [
        { column: "io_date", dir: "desc" }
      ]
    });

    this.setTableBuilt(); // 테이블 생성 시 자동 데이터 로드
    console.log('Table configuration completed');

    // AJAX 설정
    this.setAjaxUrl('/api/outbound');

    // 필터 셀렉터 설정
    this.setFilterSelector('[data-filter]');
  }
  
  // 기본 출고 데이터 생성
  getDefaultRowData() {
    const today = new Date().toISOString().split('T')[0];
    return {
      inbound_no: '',
      stock_code: '',
      io_date: today,
      quantity: 0,
      unit: 'EA',
      remark: ''
    };
  }

  // 행 추가
  addRow() {
    console.log('OutboundRegisterTable addRow called');
    const defaultData = this.getDefaultRowData();
    super.addRow(defaultData);
    console.log('OutboundRegisterTable addRow completed');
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

  // 검색 필터용 품목 선택 모달 (검색 조건에 품목코드/품목명 설정)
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
            ${closeBtn('closeSearchModal')}
          </div>
          <div class="ck-modal-body">
              <div class="ck-toolbar">
                <input
                  type="text"
                  id="searchItemNameFilter"
                  placeholder="품명으로 검색..."
                  class="input" style="width: 256px;"
                />
                <button
                  id="resetSearchFilter"
                  type="button"
                  class="btn btn-sm btn-outline"
                >
                  초기화
                </button>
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

    document.getElementById('closeSearchModal').addEventListener('click', closeModal);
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
            <tr class="search-item-row"
                data-code="${item.code}"
                data-name="${item.name}">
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

      // 품목 선택 처리 함수
      const selectItem = (code, name) => {
        this.updateSearchData('itemCode', code);
        this.updateSearchData('itemName', name);
        const itemCodeInput = document.querySelector('[data-name="ITEM_CD"]');
        const itemNameInput = document.querySelector('[data-name="ITEM_NM"]');
        if (itemCodeInput) itemCodeInput.value = code;
        if (itemNameInput) itemNameInput.value = name;
        closeModal();
      };

      // 선택 버튼 및 행 더블클릭 이벤트 등록 함수
      const attachSelectButtons = () => {
        document.querySelectorAll('.select-search-item').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            selectItem(e.target.dataset.code, e.target.dataset.name);
          });
        });
        document.querySelectorAll('.search-item-row').forEach(row => {
          row.addEventListener('dblclick', (e) => {
            selectItem(e.currentTarget.dataset.code, e.currentTarget.dataset.name);
          });
        });
      };

      // 필터링 함수
      const filterItems = (filterText) => {
        const filteredItems = items.filter(item => {
          return (item.name || '').toLowerCase().includes(filterText);
        });
        document.getElementById('searchItemTableContainer').innerHTML = renderTable(filteredItems);
        attachSelectButtons();
      };

      // 필터 이벤트 등록
      const filterInput = document.getElementById('searchItemNameFilter');
      if (filterInput) {
        filterInput.addEventListener('input', (e) => {
          filterItems(e.target.value.toLowerCase());
        });
      }

      // 초기화 버튼 이벤트 등록
      const resetButton = document.getElementById('resetSearchFilter');
      if (resetButton) {
        resetButton.addEventListener('click', (e) => {
          e.preventDefault();
          this.updateSearchData('itemCode', '');
          this.updateSearchData('itemName', '');
          const itemCodeInput = document.querySelector('[data-name="ITEM_CD"]');
          const itemNameInput = document.querySelector('[data-name="ITEM_NM"]');
          if (itemCodeInput) itemCodeInput.value = '';
          if (itemNameInput) itemNameInput.value = '';
          closeModal();
        });
      }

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

  // 품목 선택 모달 열기 (테이블 셀용)
  async openItemModal(cell) {
    // 모달이 이미 열려있으면 무시
    if (document.getElementById('itemModal')) {
      return;
    }

    // 모달 HTML 생성
    const modalHTML = `
      <div id="itemModal" class="ck-overlay">
        <div class="ck-modal" style="width: 1152px;" role="dialog" aria-modal="true">
          <div class="ck-modal-head">
            <h3>품목 선택</h3>
            ${closeBtn('closeModal')}
          </div>
          <div class="ck-modal-body">
              <div class="mb-3">
                <input
                  type="text"
                  id="itemNameFilter"
                  placeholder="품명으로 검색..."
                  class="input"
                />
              </div>
              <div id="itemTableContainer" class="ck-list-wrap" style="height: 400px;">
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
      const modal = document.getElementById('itemModal');
      if (modal) {
        modal.remove();
      }
    };

    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('itemModal').addEventListener('click', (e) => {
      if (e.target.id === 'itemModal') {
        closeModal();
      }
    });

    try {
      // 입고된 재고 목록 가져오기 (handstock 테이블)
      const response = await fetch('/api/inbound', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });

      let items = await response.json();

      // 재고가 있는 것만 필터링
      let availableItems = items.filter(item => item.quantity > 0);

      // 품명 기준 가나다순 정렬
      availableItems.sort((a, b) => {
        const nameA = a.stock_name || '';
        const nameB = b.stock_name || '';
        return nameA.localeCompare(nameB, 'ko-KR');
      });

      // 품목 선택 함수
      const selectItem = (inboundNo, code, name, inboundDate, prepDate, maxQuantity, unit, remark) => {
        // 셀에 값 설정
        cell.setValue(code);

        // 같은 행의 다른 필드도 채우기
        const row = cell.getRow();
        if (inboundNo) {
          row.getCell('inbound_no').setValue(inboundNo);
        }
        if (name) {
          row.getCell('stock_name').setValue(name);
        }
        if (inboundDate) {
          row.getCell('inbound_date').setValue(inboundDate);
        }
        if (prepDate) {
          row.getCell('preparation_date').setValue(prepDate);
        }
        if (unit) {
          row.getCell('unit').setValue(unit);
        }
        if (remark) {
          row.getCell('remark').setValue(remark);
        }

        closeModal();
      };

      // 테이블 렌더링 함수
      const renderTable = (filteredItems) => {
        let tableHTML = `
          <table class="ck-list">
            <thead>
              <tr>
                <th>입고번호</th>
                <th>품목코드</th>
                <th style="min-width: 140px;">품목명</th>
                <th style="min-width: 140px;">입고일자</th>
                <th style="min-width: 140px;">조제일자</th>
                <th style="min-width: 140px;">재고수량</th>
                <th>단위</th>
                <th style="min-width: 300px;">비고</th>
                <th>선택</th>
              </tr>
            </thead>
            <tbody>
        `;

        if (filteredItems.length === 0) {
          tableHTML += `
            <tr>
              <td colspan="9" style="padding: 32px 10px; text-align: center; color: var(--text-3); cursor: default;">
                출고 가능한 재고가 없습니다.
              </td>
            </tr>
          `;
        } else {
          filteredItems.forEach(item => {
            const inboundDate = item.inbound_date ? new Date(item.inbound_date).toISOString().split('T')[0] : '';
            const prepDate = item.preparation_date ? new Date(item.preparation_date).toISOString().split('T')[0] : '';

            tableHTML += `
              <tr class="item-modal-row"
                  data-inbound-no="${item.inbound_no || ''}"
                  data-code="${item.stock_code}"
                  data-name="${item.stock_name || ''}"
                  data-inbound-date="${inboundDate}"
                  data-prep-date="${prepDate}"
                  data-quantity="${item.quantity}"
                  data-unit="${item.unit}"
                  data-remark="${item.remark || ''}">
                <td>${item.inbound_no || ''}</td>
                <td>${item.stock_code || ''}</td>
                <td>${item.stock_name || ''}</td>
                <td>${inboundDate}</td>
                <td>${prepDate}</td>
                <td class="num" style="text-align: right;">${item.quantity || 0}</td>
                <td>${item.unit || ''}</td>
                <td style="min-width: 300px;">${item.remark || '-'}</td>
                <td>
                  <button type="button" class="select-item btn btn-sm btn-outline"
                          data-inbound-no="${item.inbound_no || ''}"
                          data-code="${item.stock_code}"
                          data-name="${item.stock_name || ''}"
                          data-inbound-date="${inboundDate}"
                          data-prep-date="${prepDate}"
                          data-quantity="${item.quantity}"
                          data-unit="${item.unit}"
                          data-remark="${item.remark || ''}">
                    선택
                  </button>
                </td>
              </tr>
            `;
          });
        }

        tableHTML += '</tbody></table>';
        return tableHTML;
      };

      // 초기 테이블 표시
      document.getElementById('itemTableContainer').innerHTML = renderTable(availableItems);

      // 필터 이벤트 등록
      const filterInput = document.getElementById('itemNameFilter');
      filterInput.addEventListener('input', (e) => {
        const filterText = e.target.value.toLowerCase();
        const filteredItems = availableItems.filter(item => {
          const itemName = (item.stock_name || '').toLowerCase();
          return itemName.includes(filterText);
        });
        document.getElementById('itemTableContainer').innerHTML = renderTable(filteredItems);

        // 필터링 후 이벤트 재등록
        attachEventListeners();
      });

      // 이벤트 리스너 등록 함수
      const attachEventListeners = () => {
        // 선택 버튼 클릭 이벤트
        document.querySelectorAll('.select-item').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation(); // 행 더블클릭 이벤트와 충돌 방지
            const inboundNo = e.target.dataset.inboundNo;
            const code = e.target.dataset.code;
            const name = e.target.dataset.name;
            const inboundDate = e.target.dataset.inboundDate;
            const prepDate = e.target.dataset.prepDate;
            const maxQuantity = e.target.dataset.quantity;
            const unit = e.target.dataset.unit;
            const remark = e.target.dataset.remark;
            selectItem(inboundNo, code, name, inboundDate, prepDate, maxQuantity, unit, remark);
          });
        });

        // 행 더블클릭 이벤트
        document.querySelectorAll('.item-modal-row').forEach(row => {
          row.addEventListener('dblclick', (e) => {
            const inboundNo = e.currentTarget.dataset.inboundNo;
            const code = e.currentTarget.dataset.code;
            const name = e.currentTarget.dataset.name;
            const inboundDate = e.currentTarget.dataset.inboundDate;
            const prepDate = e.currentTarget.dataset.prepDate;
            const maxQuantity = e.currentTarget.dataset.quantity;
            const unit = e.currentTarget.dataset.unit;
            const remark = e.currentTarget.dataset.remark;
            selectItem(inboundNo, code, name, inboundDate, prepDate, maxQuantity, unit, remark);
          });
        });
      };

      // 초기 이벤트 등록
      attachEventListeners();

    } catch (error) {
      console.error('품목 목록 조회 실패:', error);
      document.getElementById('itemTableContainer').innerHTML = `
        <div class="ck-error-msg">
          품목 목록을 불러오는데 실패했습니다.
        </div>
      `;
    }
  }
}