describe('Umbraco Login', () => {
    // ข้าม error ของแอพ
    Cypress.on('uncaught:exception', (err, runnable) => {
        return false;
    });

    it('should login to Umbraco', () => {
        // เข้าสู่หน้า Login
        cy.visit('https://partner.dev.softdebut.com/umbraco/');

        // โหลดข้อมูล User/Pass
        cy.fixture('datatest_events.json').then((data) => {
            // กรอก Email
            cy.get('#username-input').type(data.username);

            // กรอก Password
            cy.get('#password-input').type(data.password);

            // กดปุ่ม Login
            cy.get('#umb-login-button', { includeShadowDom: true }).click();

            // รอจนโหลดเสร็จและกด Events
            cy.contains('.section__name', 'Events', { timeout: 15000 }).click();

            // กดปุ่ม Add new Event
            cy.contains('button', 'Add new Event').click();

            // รอให้ Overlay ของ SweetAlert หายไป (ถ้ามี)
            cy.get('.swal2-container').should('not.exist');

            // กรอกชื่ออีเวนต์
            cy.get('#eventNameInput').type(data.event.name);

            // คำนวณวันที่
            const today = new Date();
            const tomorrow = new Date(today);
            tomorrow.setDate(today.getDate() + 1);

            const dayAfterTomorrow = new Date(today);
            dayAfterTomorrow.setDate(today.getDate() + 2);

            const formatDate = (date: Date) => date.toISOString().split('T')[0];
            const todayStr = formatDate(today);
            const tomorrowStr = formatDate(tomorrow);
            const dayAfterTomorrowStr = formatDate(dayAfterTomorrow);

            // ฟังก์ชันสำหรับกรอก Date Picker (แก้ปัญหา Flatpickr/ng-change)
            const fillDatePicker = (selector: string, value: string) => {
                cy.get(selector)
                    .invoke('val', value)
                    .trigger('change', { force: true })
                    .trigger('input', { force: true }); // Trigger extra events just in case
            };

            // ช่วงเวลาลงทะเบียน (วันนี้ - พรุ่งนี้)
            fillDatePicker('#registrationStartDatePicker', todayStr);
            cy.get('input[ng-model="newEvent.registrationStartTime"]').type(data.event.registration.startTime, { force: true });

            fillDatePicker('#registrationEndDatePicker', tomorrowStr);
            cy.get('input[ng-model="newEvent.registrationEndTime"]').type(data.event.registration.endTime, { force: true });

            // วันที่จัดงาน (มะรืนนี้)
            fillDatePicker('#startDatePicker', dayAfterTomorrowStr);
            cy.get('input[ng-model="newEvent.startTime"]').type(data.event.eventDate.startTime, { force: true });
            cy.get('input[ng-model="newEvent.endTime"]').type(data.event.eventDate.endTime, { force: true });

            fillDatePicker('#endDatePicker', dayAfterTomorrowStr);
            cy.get('input[ng-model="newEvent.endDateStartTime"]').type(data.event.eventDate.endDateStartTime, { force: true });
            cy.get('input[ng-model="newEvent.endDateEndTime"]').type(data.event.eventDate.endDateEndTime, { force: true });

            // วันเวลาร่วมกิจกรรม (มะรืนนี้)
            fillDatePicker('#accessEventStartDatePicker', dayAfterTomorrowStr);
            cy.get('input[ng-model="newEvent.accessEventStartTime"]').type(data.event.accessPeriod.startTime, { force: true });

            fillDatePicker('#accessEventEndDatePicker', dayAfterTomorrowStr);
            cy.get('input[ng-model="newEvent.accessEventEndTime"]').type(data.event.accessPeriod.endTime, { force: true });

            // สถานที่
            cy.get('input[ng-model="newEvent.location"]').type(data.event.location.name, { force: true });
            cy.get('textarea[ng-model="newEvent.locationText"]').type(data.event.location.details, { force: true });
            cy.get('input[ng-model="newEvent.locationMapUrl"]').type(data.event.location.mapUrl, { force: true });

            // เงื่อนไข (Rich Text)
            // ใช้ cy.type หรืออาจจะต้องใช้ logic พิเศษสำหรับ contenteditable แต่ลอง type ก่อน
            cy.get('#richTextEditor').type(data.event.terms, { force: true });

            // รายละเอียดเพิ่มเติม (Rich Text)
            cy.get('#richTextDescriptionEditor').type(data.event.additionalDetails.description, { force: true });

            // อัปโหลดรูปภาพ
            cy.get('#eventFileUploadDescription').selectFile(`cypress/fixtures/${data.event.additionalDetails.image}`, { force: true });

            // อัปโหลดเอกสาร
            cy.get('#eventFileUpload').selectFile(`cypress/fixtures/${data.event.additionalDetails.document}`, { force: true });

            // อัปโหลดไฟล์ CSV (รายชื่อและอีเมลลูกค้า)
            cy.get('#csvFileUpload').selectFile(`cypress/fixtures/${data.event.additionalDetails.csvFile}`, { force: true });

            // รอและกดปุ่ม ตกลง (OK) บน SweetAlert โมดอล
            cy.get('.swal2-confirm').should('be.visible').click();

            // รอให้ Overlay ของ SweetAlert หายไปจริง ๆ ก่อนกรอกข้อมูลต่อ
            cy.get('.swal2-container').should('not.exist');
            cy.wait(500); // Wait a bit more for animations to finish

            // ส่วนต้นของอีเมลยืนยันการลงทะเบียน (Rich Text)
            // ใช้ clear() ก่อน type เพื่อความชัวร์
            cy.get('#emailContentSectionHeaderEditor').clear({ force: true }).type(data.event.emailTemplates.header, { force: true });

            // ส่วนท้ายของอีเมลเชิญชวน (Rich Text)
            cy.get('#emailContentSectionFooterEditor').clear({ force: true }).type(data.event.emailTemplates.footer, { force: true });

            // อัปโหลดรูปภาพประกอบการเชิญร่วมงาน
            cy.get('#emailImageUpload').selectFile(`cypress/fixtures/${data.event.emailTemplates.image}`, { force: true });

            // อัปโหลดรูปภาพรายละเอียดการเข้าร่วมงาน
            cy.get('#joinEventDetailUpload').selectFile(`cypress/fixtures/${data.event.emailTemplates.joinEventImage}`, { force: true });
        });
    });
});
