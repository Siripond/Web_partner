describe('Supplier Registration', () => {
    it('should fill the registration form using fixture data', () => {
        // ฟังก์ชันช่วยสร้างเลขประจำตัวผู้เสียภาษี 13 หลักแบบสุ่ม
        const randomTaxId = () => {
            let id = '';
            for (let i = 0; i < 13; i++) {
                id += Math.floor(Math.random() * 10);
            }
            return id;
        };

        // ฟังก์ชันช่วยสร้างเลขสุ่ม 3 หลัก
        const random3Digits = () => {
            return Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        };

        // โหลดข้อมูลทดสอบจากไฟล์ fixture
        cy.fixture('datatest_supplier.json').then((data) => {
            // ไปยังหน้าลงทะเบียน
            cy.visit('/regis-supplier/');
            cy.url().should('include', '/regis-supplier/');

            // ข้อมูลบริษัท
            cy.get('#tax_id').type(randomTaxId());               // ← สุ่มเลขประจำตัวผู้เสียภาษี
            cy.get('#nationality_id').select('1176');             // ไทย
            const suffix = random3Digits();
            cy.get('#supplierName_th').type(`${data.partner.name_th} ${suffix}`);
            cy.get('#supplierName_en').type(`${data.partner.name_en} ${suffix}`);
            const branchValue = data.partner.branch === 'Head Office' ? '0' : '1';
            cy.get('#branch').select(branchValue);
            cy.get('#phoneNumber').type(data.partner.company_phone);
            cy.get('#facebook').type(data.partner.facebook || '');
            cy.get('#companyWebsite').type(data.partner.company_website || '');

            // ข้อมูลผู้ติดต่อ
            cy.get('#contact_first_name').type(data.partner.contact_first_name || '');
            cy.get('#contact_last_name').type(data.partner.contact_last_name || '');
            cy.get('#contact_email').type(data.partner.email);
            cy.get('#contact_phone').type(data.partner.contact_phone || '');
            cy.get('#jobFunction').type(data.partner.job_function || '');

            // ยินยอมข้อตกลง
            cy.get('#consent').check({ force: true });

            // ส่งแบบฟอร์ม (เอาคอมเมนต์ออกเมื่อพร้อม)
            // cy.get('#btnSend').click();   //ถ้าอยากให้กดคลิกเลย ก็เอาคอมเม้นบรรทัดนี้ออก
        });
    });
});
