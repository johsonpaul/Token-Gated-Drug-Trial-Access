(define-constant ERR-NOT-AUTHORIZED u100)
(define-constant ERR-INVALID-TRIAL-ID u101)
(define-constant ERR-INVALID-TOKEN-BALANCE u102)
(define-constant ERR-INVALID-HEALTH-PROFILE u103)
(define-constant ERR-INVALID-PRIORITY-SCORE u104)
(define-constant ERR-TRIAL-FULL u105)
(define-constant ERR-TRIAL-NOT-FOUND u106)
(define-constant ERR-TRIAL-EXPIRED u107)
(define-constant ERR-ALREADY-ENROLLED u108)
(define-constant ERR-INVALID-DEADLINE u109)
(define-constant ERR-INVALID-SLOTS u110)
(define-constant ERR-INVALID-ADMIN u111)
(define-constant ERR-INVALID-STATUS u112)
(define-constant ERR-INVALID-TOKEN-CONTRACT u113)
(define-constant ERR-INVALID-PROFILE-CONTRACT u114)
(define-constant ERR-INVALID-SCORER-CONTRACT u115)
(define-constant ERR-INVALID-ORACLE-CONTRACT u116)
(define-constant ERR-INVALID-AUDIT-CONTRACT u117)
(define-constant ERR-INVALID-GOV-CONTRACT u118)
(define-constant ERR-ENROLLMENT-CLOSED u119)
(define-constant ERR-INSUFFICIENT-SCORE u120)
(define-constant ERR-INVALID-LOCATION u121)
(define-constant ERR-INVALID-AGE u122)
(define-constant ERR-INVALID-GENDER u123)
(define-constant ERR-INVALID-ETHNICITY u124)
(define-constant ERR-TRANSFER-FAILED u125)
(define-constant ERR-VERIFICATION-FAILED u126)
(define-constant ERR-MAX-ENROLLMENTS-EXCEEDED u127)
(define-constant ERR-INVALID-PARAM u128)

(define-data-var next-enrollment-id uint u0)
(define-data-var max-enrollments uint u10000)
(define-data-var enrollment-fee uint u500)
(define-data-var admin-principal principal tx-sender)
(define-data-var token-contract principal 'SP000000000000000000002Q6VF78)
(define-data-var profile-contract principal 'SP000000000000000000002Q6VF78)
(define-data-var scorer-contract principal 'SP000000000000000000002Q6VF78)
(define-data-var oracle-contract principal 'SP000000000000000000002Q6VF78)
(define-data-var audit-contract principal 'SP000000000000000000002Q6VF78)
(define-data-var gov-contract principal 'SP000000000000000000002Q6VF78)

(define-map trials uint {slots: uint, filled: uint, deadline: uint, min-score: uint, status: bool, admin: principal})
(define-map enrollments uint {trial-id: uint, participant: principal, score: uint, timestamp: uint, verified: bool, location: (string-utf8 100), age: uint, gender: (string-utf8 10), ethnicity: (string-utf8 50)})
(define-map participant-trials principal (list 10 uint))
(define-map trial-participants uint (list 1000 uint))

(define-read-only (get-trial (trial-id uint))
  (map-get? trials trial-id))

(define-read-only (get-enrollment (enroll-id uint))
  (map-get? enrollments enroll-id))

(define-read-only (get-participant-trials (participant principal))
  (map-get? participant-trials participant))

(define-read-only (get-trial-participants (trial-id uint))
  (map-get? trial-participants trial-id))

(define-read-only (is-enrolled (participant principal) (trial-id uint))
  (is-some (index-of (unwrap! (get-participant-trials participant) false) trial-id)))

(define-private (validate-trial-id (trial-id uint))
  (if (> trial-id u0) (ok true) (err ERR-INVALID-TRIAL-ID)))

(define-private (validate-slots (slots uint))
  (if (and (> slots u0) (<= slots u1000)) (ok true) (err ERR-INVALID-SLOTS)))

(define-private (validate-deadline (deadline uint))
  (if (> deadline block-height) (ok true) (err ERR-INVALID-DEADLINE)))

(define-private (validate-min-score (score uint))
  (if (<= score u100) (ok true) (err ERR-INVALID-PRIORITY-SCORE)))

(define-private (validate-location (loc (string-utf8 100)))
  (if (and (> (len loc) u0) (<= (len loc) u100)) (ok true) (err ERR-INVALID-LOCATION)))

(define-private (validate-age (age uint))
  (if (and (>= age u18) (<= age u100)) (ok true) (err ERR-INVALID-AGE)))

(define-private (validate-gender (gender (string-utf8 10)))
  (if (or (is-eq gender "male") (is-eq gender "female") (is-eq gender "other")) (ok true) (err ERR-INVALID-GENDER)))

(define-private (validate-ethnicity (ethnicity (string-utf8 50)))
  (if (> (len ethnicity) u0) (ok true) (err ERR-INVALID-ETHNICITY)))

(define-private (validate-token-balance (participant principal) (required uint))
  (if (>= (unwrap-panic (contract-call? .token-minter get-balance participant)) required) (ok true) (err ERR-INVALID-TOKEN-BALANCE)))

(define-private (validate-health-profile (participant principal))
  (unwrap-panic (contract-call? .health-profile-registry has-profile participant)))

(define-private (get-priority-score (participant principal) (trial-id uint))
  (unwrap-panic (contract-call? .priority-scorer compute-score participant trial-id)))

(define-private (verify-participant (participant principal))
  (unwrap-panic (contract-call? .verification-oracle verify participant)))

(define-private (log-audit (enroll-id uint))
  (unwrap-panic (contract-call? .audit-trail log-enrollment enroll-id)))

(define-public (set-admin (new-admin principal))
  (begin
    (asserts! (is-eq tx-sender (var-get admin-principal)) (err ERR-NOT-AUTHORIZED))
    (var-set admin-principal new-admin)
    (ok true)))

(define-public (set-token-contract (contract principal))
  (begin
    (asserts! (is-eq tx-sender (var-get admin-principal)) (err ERR-NOT-AUTHORIZED))
    (var-set token-contract contract)
    (ok true)))

(define-public (set-profile-contract (contract principal))
  (begin
    (asserts! (is-eq tx-sender (var-get admin-principal)) (err ERR-NOT-AUTHORIZED))
    (var-set profile-contract contract)
    (ok true)))

(define-public (set-scorer-contract (contract principal))
  (begin
    (asserts! (is-eq tx-sender (var-get admin-principal)) (err ERR-NOT-AUTHORIZED))
    (var-set scorer-contract contract)
    (ok true)))

(define-public (set-oracle-contract (contract principal))
  (begin
    (asserts! (is-eq tx-sender (var-get admin-principal)) (err ERR-NOT-AUTHORIZED))
    (var-set oracle-contract contract)
    (ok true)))

(define-public (set-audit-contract (contract principal))
  (begin
    (asserts! (is-eq tx-sender (var-get admin-principal)) (err ERR-NOT-AUTHORIZED))
    (var-set audit-contract contract)
    (ok true)))

(define-public (set-gov-contract (contract principal))
  (begin
    (asserts! (is-eq tx-sender (var-get admin-principal)) (err ERR-NOT-AUTHORIZED))
    (var-set gov-contract contract)
    (ok true)))

(define-public (create-trial (slots uint) (deadline uint) (min-score uint))
  (let ((trial-id (+ (var-get next-enrollment-id) u1)))
    (asserts! (is-eq tx-sender (var-get admin-principal)) (err ERR-NOT-AUTHORIZED))
    (try! (validate-slots slots))
    (try! (validate-deadline deadline))
    (try! (validate-min-score min-score))
    (map-set trials trial-id {slots: slots, filled: u0, deadline: deadline, min-score: min-score, status: true, admin: tx-sender})
    (ok trial-id)))

(define-public (enroll (trial-id uint) (location (string-utf8 100)) (age uint) (gender (string-utf8 10)) (ethnicity (string-utf8 50)))
  (let ((enroll-id (var-get next-enrollment-id)) (trial (unwrap! (get-trial trial-id) (err ERR-TRIAL-NOT-FOUND))) (score (get-priority-score tx-sender trial-id)))
    (asserts! (< block-height (get deadline trial)) (err ERR-TRIAL-EXPIRED))
    (asserts! (get status trial) (err ERR-ENROLLMENT-CLOSED))
    (asserts! (< (get filled trial) (get slots trial)) (err ERR-TRIAL-FULL))
    (asserts! (not (is-enrolled tx-sender trial-id)) (err ERR-ALREADY-ENROLLED))
    (try! (validate-location location))
    (try! (validate-age age))
    (try! (validate-gender gender))
    (try! (validate-ethnicity ethnicity))
    (try! (validate-token-balance tx-sender u1))
    (try! (validate-health-profile tx-sender))
    (asserts! (>= score (get min-score trial)) (err ERR-INSUFFICIENT-SCORE))
    (let ((verified (verify-participant tx-sender)))
      (asserts! verified (err ERR-VERIFICATION-FAILED))
      (map-set enrollments enroll-id {trial-id: trial-id, participant: tx-sender, score: score, timestamp: block-height, verified: true, location: location, age: age, gender: gender, ethnicity: ethnicity})
      (map-set participant-trials tx-sender (append (default-to (list) (get-participant-trials tx-sender)) enroll-id))
      (map-set trial-participants trial-id (append (default-to (list) (get-trial-participants trial-id)) enroll-id))
      (map-set trials trial-id (merge trial {filled: (+ (get filled trial) u1)}))
      (log-audit enroll-id)
      (var-set next-enrollment-id (+ enroll-id u1))
      (print {event: "enrolled", id: enroll-id})
      (ok enroll-id))))

(define-public (close-trial (trial-id uint))
  (let ((trial (unwrap! (get-trial trial-id) (err ERR-TRIAL-NOT-FOUND))))
    (asserts! (is-eq tx-sender (get admin trial)) (err ERR-NOT-AUTHORIZED))
    (map-set trials trial-id (merge trial {status: false}))
    (ok true)))

(define-public (get-enrollment-count)
  (ok (var-get next-enrollment-id)))