Gentle Six DB 설계 초안

## 범위
배포된 브라우저 코드에서 추론한 새 Supabase 프로젝트용 데이터베이스 설계입니다. 기존 데이터베이스 구조나 데이터 덤프가 아닙니다.

## 주요 엔터티
- 워크스페이스: workspaces, workspace_members, workspace_parts
- 운영/프로젝트: workspace_records, record_relations, record_collaborators, workspace_record_history, project_milestones
- 스크럼: daily_scrum_entries, scrum_shared_items, scrum_settings, scrum_change_history
- 가입: member_signup_requests
- 회계: finance_roles, finance_settings, finance_fund_rounds, finance_allocations, finance_purchases, finance_subscriptions, finance_receipts, finance_events, finance_purge_log

## 기존 프런트엔드가 기대하는 서버 RPC
워크스페이스: gs_snapshot, gs_save_record, gs_record, gs_save_directory, gs_save_settings, gs_archive_record, gs_export. 프로젝트: gs_project_snapshot, gs_link_weekly_task, gs_milestone_save, gs_meeting_task_create, gs_task_batch. 스크럼: gs_scrum_snapshot, gs_daily_scrum_save, gs_scrum_shared_save, gs_scrum_settings_save, gs_scrum_history. 계정: gs_signup_queue, gs_signup_decide. 회계: gs_finance_snapshot, gs_finance_config, gs_finance_create, gs_finance_transition, gs_finance_bulk_approve, gs_finance_receipt, gs_finance_subscription, gs_finance_history, gs_finance_manage, gs_finance_purge_log, gs_finance_save_round, gs_finance_save_allocations, gs_finance_classify_purchase.

## 중요
SQL은 테이블, 인덱스, 읽기용 RLS 기본안을 만듭니다. RPC 함수는 포함하지 않았으므로 이 SQL만으로 기존 프런트엔드가 작동하지 않습니다. 특히 저장/승인/정산은 서버 측 RPC에 역할 확인, 입력 검증, 낙관적 잠금(version), 감사 로그를 구현해야 합니다. 직접 테이블 쓰기는 차단하는 설계입니다.

영수증은 비공개 Supabase Storage 버킷을 생성합니다. 파일 경로는 workspace UUID / purchase UUID / file UUID로 구성하고, 구매 열람 권한을 검사한 뒤 만료가 짧은 서명 URL을 사용하세요. service_role 키는 브라우저에 넣으면 안 됩니다.

JSONB 필드는 초기에는 유연성을 위해 남겼습니다. 안정화 후 검색·제약이 필요한 요소는 정규화하세요. 운영 데이터나 기존 앱의 키를 복사하지 말고, 새 프로젝트에서 개발자 검토와 테스트 후 적용하세요.
