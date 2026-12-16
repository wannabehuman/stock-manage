/**
 * @ Overview: CommonTable 기반 Tabulator 모달 컴포넌트
 * @ History: 2025-10-25 / Claude / CommonTable 상속으로 리팩토링
 */

import { CommonTable } from './commonTable.js';
import { icon, closeBtn, ensureUiStyles } from './ui.js';
import { toast } from '../../ui/toast.js';

export class TabulatorModal extends CommonTable {
  constructor(options = {}) {
    super();

    // 모달 고유 속성
    this.modalId = options.modalId || `tabulatorModal_${Date.now()}`;
    this.title = options.title || '데이터 관리';
    this.subtitle = options.subtitle || '';
    this.width = options.width || '1400px';
    this.tableHeight = options.tableHeight || '500px';
    this.placeholder = options.placeholder || '데이터가 없습니다.';

    // 버튼 설정
    this.showAddButton = options.showAddButton !== false;
    this.showSaveButton = options.showSaveButton !== false;
    this.addButtonText = options.addButtonText || '행 추가';
    this.saveButtonText = options.saveButtonText || '저장';

    // 콜백 함수
    this.onAddRow = options.onAddRow || null;
    this.onClose = options.onClose || null;

    // 자동 데이터 로드 설정
    this.autoLoad = options.autoLoad !== false;

    // 모달 DOM 참조
    this.modal = null;

    // CommonTable 설정
    this.setFields(options.columns || []);
    this.setTbSelectorId(`${this.modalId}_table`);
    this.setTableName(options.title || '모달 테이블');

    // Tabulator 설정
    this.setCtbSetting({
      height: this.tableHeight,
      layout: "fitDataStretch",
      placeholder: this.placeholder,
      data: options.data || []
    });

    // AJAX URL 설정 (옵션으로 제공 가능)
    if (options.ajaxUrl) {
      this.setAjaxUrl(options.ajaxUrl);
    }

    // 필터 데이터 설정 (특정 품목만 조회하기 위함)
    this.modalFilterData = options.filterData || null;

    // 저장 성공 시 콜백 오버라이드 (모달을 닫지 않고 데이터만 리프레시)
    this.putSuccess = () => {
      this._single.resetData('saveData');
      toast('저장되었습니다.', 'ok');
      // 모달은 닫지 않고 데이터 리프레시 (필요시 getMainList 호출)
      if (options.refreshOnSave !== false) {
        this.getMainList();
      }
      // 부모 콜백 호출 (재고현황 테이블 리프레시 등)
      if (options.onSaveSuccess) {
        options.onSaveSuccess();
      }
    };
  }

  /**
   * 필터 데이터 반환 (CommonTable의 setGetFilter 오버라이드)
   * 모달 전용 필터가 있으면 우선 사용
   */
  setGetFilter() {
    // 모달 전용 필터가 있으면 사용
    if (this.modalFilterData) {
      return this.modalFilterData;
    }

    // 없으면 부모 클래스의 기본 동작 수행
    const filterSelector = this._single.getData('filterSelector');
    let validate = true;
    if (filterSelector) {
      document.querySelectorAll(filterSelector).forEach(d => {
        this._filterData[d.dataset.name] = d.value;
      });
      validate = this.dateChecker();
    }
    return validate ? this._filterData : false;
  }

  /**
   * 모달 HTML 생성
   */
  _createModalHTML() {
    return `
      <div id="${this.modalId}" class="ck-overlay">
        <div class="ck-modal" style="width: ${this.width};" role="dialog" aria-modal="true">
          <div class="ck-modal-head">
            <div>
              <h3>${this.title}</h3>
              ${this.subtitle ? `<p>${this.subtitle}</p>` : ''}
            </div>
            ${closeBtn(`${this.modalId}_close`)}
          </div>

          <div class="ck-modal-body">
            <div class="ck-toolbar">
              <p class="ck-hint">${icon('pencil', 13)}행을 추가하고 정보를 입력한 후 저장 버튼을 클릭하세요.</p>
              <div class="toolbar">
                ${this.showAddButton ? `<button id="${this.modalId}_addRow" type="button" class="btn btn-sm btn-outline">${icon('plus')}${this.addButtonText}</button>` : ''}
                ${this.showSaveButton ? `<button id="${this.modalId}_save" type="button" class="btn btn-sm btn-dark">${icon('save')}${this.saveButtonText}</button>` : ''}
              </div>
            </div>
            <div id="${this.modalId}_table"></div>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * 모달 열기
   */
  async open() {
    // 이미 열려있으면 무시
    if (document.getElementById(this.modalId)) {
      return;
    }

    // 모달 HTML 추가
    ensureUiStyles();
    document.body.insertAdjacentHTML('beforeend', this._createModalHTML());
    this.modal = document.getElementById(this.modalId);

    // 닫기 버튼 이벤트
    const closeBtn = document.getElementById(`${this.modalId}_close`);
    closeBtn.addEventListener('click', () => this.close());

    // 모달 배경 클릭 시 닫기
    this.modal.addEventListener('click', (e) => {
      if (e.target.id === this.modalId) {
        this.close();
      }
    });

    // DOM 렌더링 대기
    await new Promise(resolve => setTimeout(resolve, 50));

    // CommonTable의 init() 메서드로 테이블 생성
    if (this.autoLoad) {
      this.setTableBuilt(); // 자동 로드가 필요한 경우만 활성화
    }
    this.init();

    // 데이터 자동 로드 (ajaxUrl이 설정되어 있고 빈 문자열이 아닐 때만)
    if (this.autoLoad && this._ajaxUrl && this._ajaxUrl !== './index.ajax.php' && this._ajaxUrl !== '') {
      this.getMainList();
    }

    // 행 추가 버튼 이벤트
    if (this.showAddButton) {
      const addBtn = document.getElementById(`${this.modalId}_addRow`);
      if (addBtn) {
        addBtn.addEventListener('click', () => {
          if (this.onAddRow) {
            // 커스텀 콜백이 있으면 사용 (table, modalInstance 전달)
            this.onAddRow(this._tblList, this);
          } else {
            // 기본 동작: CommonTable의 addRow 사용
            this.addRow();
          }
        });
      }
    }

    // 저장 버튼 이벤트
    if (this.showSaveButton) {
      const saveBtn = document.getElementById(`${this.modalId}_save`);
      if (saveBtn) {
        saveBtn.addEventListener('click', () => {
          // CommonTable의 saveData 메서드 사용
          this.saveData();
        });
      }
    }

    return this._tblList;
  }

  /**
   * 저장 메서드 (CommonTable의 putData 호출)
   */
  saveData() {
    this.putData();
  }

  /**
   * 모달 닫기
   */
  close() {
    if (this.modal) {
      this.modal.remove();
      this.modal = null;
      this._tblList = null;
    }

    if (this.onClose) {
      this.onClose();
    }
  }

  /**
   * 테이블 인스턴스 반환
   */
  getTable() {
    return this._tblList;
  }

  /**
   * 데이터 가져오기
   */
  getData() {
    return this._tblList ? this._tblList.getData() : [];
  }

  /**
   * 데이터 설정
   */
  setData(data) {
    if (this._tblList) {
      this._tblList.setData(data);
    }
  }
}
