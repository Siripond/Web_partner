describe('User Profile', () => {
    // ข้าม error ของแอพ
    Cypress.on('uncaught:exception', (err, runnable) => {
        // return false เพื่อไม่ให้ test fail
        return false;
    });

    it('should open the user profile page', () => {
        cy.fixture('emailtest.json').then((emailData) => {
            cy.visit('https://partner.dev.softdebut.com/user-profile');

            cy.get('#username').type(emailData.email);
            cy.get('#password').type('@Test123456');
            cy.get('#loginBtn').click();

            // รอ login และโหลดหน้า profile
            cy.url().should('include', '/user-profile');

            // ฟังก์ชันข้าม field ที่มีข้อมูลแล้ว
            const fillIfEmpty = (selector: string, value: string) => {
                cy.get(selector).then(($el) => {
                    if (!$el.val()) {
                        cy.wrap($el).type(value);
                    }
                });
            };

            const selectIfEmpty = (selector: string, value: string) => {
                cy.get(selector).then(($el) => {
                    const val = $el.val();
                    if (!val || val === '' || val === '?') {
                        cy.wrap($el).select(value);
                    }
                });
            };

            // ตรวจสอบเบอร์โทร (แก้ 66 เป็น 0)
            const fillPhoneIfInvalid = (selector: string, value: string) => {
                cy.get(selector).then(($el) => {
                    const val = $el.val() as string;
                    // ตรวจสอบว่าเป็นตัวเลขเท่านั้น
                    const numericVal = val ? val.replace(/\D/g, '') : '';
                    // ถ้าว่างหรือไม่ได้ขึ้นต้นด้วย 0 (เช่นขึ้นต้นด้วย 66) ให้แก้ใหม่
                    if (!val || !numericVal.startsWith('0')) {
                        cy.wrap($el).clear().type(value);
                    }
                });
            };

            // โหลดข้อมูลและกรอกฟอร์ม
            cy.fixture('datatest_user_profile.json').then((data) => {
                // Override email from emailtest.json
                data.CompanyEmail = emailData.email;
                data.Contact.Primary.Email = emailData.email;

                // คลิกแก้ไขโปรไฟล์
                cy.get('#editBtnCompany').click();

                // กรอกข้อมูลบริษัท
                selectIfEmpty('#national-company', data.NationalityId);
                fillIfEmpty('#partner-name-th', data.PartnerNameTh);
                fillIfEmpty('#partner-name-en', data.PartnerNameEn);
                selectIfEmpty('#branch', data.BranchName);

                if (data.BranchName === '__OTHER__') {
                    fillIfEmpty('#branch-name-input', data.BranchNameCustom);
                }
                selectIfEmpty('#company-type', data.CompanyTypeId);
                fillIfEmpty('#business-reg-no', data.BusinessRegNo);
                fillPhoneIfInvalid('#company-phone', data.CompanyPhone);
                fillIfEmpty('#company-email', data.CompanyEmail);
                fillIfEmpty('#company-website', data.CompanyWebsite);
                fillIfEmpty('#company-facebook', data.Facebook);

                // ข้อมูลเพิ่มเติม
                selectIfEmpty('#annual-revenue', data.AnnualRevenue);
                selectIfEmpty('#num-employees', data.NumberOfEmployees);
                fillIfEmpty('#company-years', data.CompanyYears);

                // เลือก checkbox หลายตัวเลือก
                // ฟังก์ชันเช็ค checkbox จาก array
                const checkBoxes = (values: string[], selectorClass: string) => {
                    values.forEach(val => {
                        cy.get(`input.${selectorClass}[value="${val}"]`).check({ force: true });
                    });
                };

                checkBoxes(data.FocusedMarket, 'focused-market-checkbox');
                checkBoxes(data.CustomerSegment, 'customer-segment-checkbox');
                checkBoxes(data.ProductCategories, 'product-category-checkbox');

                // จัดการข้อมูลผู้ถือหุ้น
                data.Owners.forEach((owner: any, index: number) => {
                    // เพิ่มแถวผู้ถือหุ้นถ้าจำเป็น 
                    // ตรวจสอบ input (เพิ่ม logic การเพิ่มแถวถ้าจำเป็นในอนาคต)
                    if (index > 0) {
                        cy.get('body').then($body => {
                            if ($body.find(`input[name="OwnerName[]"]`).length <= index) {
                                cy.get('#addOwnerRow').click();
                            }
                        });
                    }

                    cy.get('input[name="OwnerName[]"]').eq(index).then($el => {
                        if (!$el.val()) cy.wrap($el).type(owner.Name);
                    });
                    cy.get('input[name="OwnerPercent[]"]').eq(index).then($el => {
                        if (!$el.val()) cy.wrap($el).type(owner.Percent);
                    });
                });

                // อัพโหลดไฟล์

                const fileName = 'TestFlie01.pdf';
                cy.get('input[name="document1"]').selectFile(`cypress/fixtures/${fileName}`, { force: true });
                cy.get('input[name="document2"]').selectFile(`cypress/fixtures/${fileName}`, { force: true });
                cy.get('input[name="document3"]').selectFile(`cypress/fixtures/${fileName}`, { force: true });

                // ถัดไป
                cy.get('#nextTabBtn').click();

                // ----------------------------------------
                // แท็บที่อยู่
                // ----------------------------------------

                // ตรวจสอบว่าอยู่หน้าที่อยู่
                cy.contains('h3', 'Address Details').should('be.visible');

                // คลิกแก้ไขถ้าจำเป็น
                cy.get('body').then(($body) => {
                    if ($body.find('#editBtnAddress').length > 0 && $body.find('#editBtnAddress').is(':visible')) {
                        cy.get('#editBtnAddress').click();
                    }
                });

                // กรอกที่อยู่
                fillIfEmpty('#address-no', data.Address.AddressNo);
                fillIfEmpty('#village-number', data.Address.VillageNumber);
                fillIfEmpty('#alley', data.Address.Alley);
                fillIfEmpty('#road', data.Address.Road);

                selectIfEmpty('#country-address', data.Address.CountryId);

                // รอ dropdown จังหวัด
                if (data.Address.CountryId === '1170') {
                    cy.get('#province-thai').then($select => {
                        if (!$select.val() || $select.val() === '') {
                            cy.wrap($select).should('not.be.disabled').find('option').should('have.length.gt', 1);
                            cy.wrap($select).select(data.Address.ProvinceId);
                        }
                    });

                    cy.get('#district-thai').then($select => {
                        // รอตัวเลือกก่อนเลือก
                        if (!$select.val() || $select.val() === '') {
                            cy.wrap($select).should('not.be.disabled').find('option').should('have.length.gt', 1);
                            cy.get('#district-thai').find('option').eq(1).then($opt => {
                                cy.wrap($select).select($opt.val());
                            });
                        }
                    });

                    cy.get('#sub-district-thai').then($select => {
                        if (!$select.val() || $select.val() === '') {
                            cy.wrap($select).should('not.be.disabled').find('option').should('have.length.gt', 1);
                            cy.get('#sub-district-thai').find('option').eq(1).then($opt => {
                                cy.wrap($select).select($opt.val());
                            });
                        }
                    });

                    fillIfEmpty('#postcode-thai', data.Address.PostalCodeTh);
                }

                fillPhoneIfInvalid('#address-phone', data.Address.AddressPhone);
                fillIfEmpty('#address-fax', data.Address.AddressFax);


                // ----------------------------------------
                // ที่อยู่วางบิล
                // ----------------------------------------
                if (data.Billing.SameAsAddress) {
                    cy.get('#sameAsCompanyAddress').check();
                }

                // ----------------------------------------
                // เงื่อนไขการวางบิล
                // ----------------------------------------
                if (data.Billing.CustomerCashFlag) {
                    cy.get('#customerCash').check();
                }
                if (data.Billing.CustomerCreditFlag) {
                    cy.get('#customerCredit').check();
                }

                fillIfEmpty('#billingDate', data.Billing.BillingDay);
                fillIfEmpty('#billingPerson', data.Billing.BillingPersonName);
                fillIfEmpty('#paymentDate', data.Billing.DateOfPayment);

                fillIfEmpty('#contactPersonFirstname', data.Billing.ContactPersonFirstname);
                fillIfEmpty('#contactPersonLastname', data.Billing.ContactPersonLastname);
                fillIfEmpty('#contactPersonPosition', data.Billing.ContactPersonPosition);
                fillPhoneIfInvalid('#contactPersonPhone', data.Billing.ContactTel);
                fillIfEmpty('#contactPersonEmail', data.Billing.ContactPersonEmail);

                selectIfEmpty('#paymentMethod', data.Billing.PaymentMethodId);
                selectIfEmpty('#countingCredit', data.Billing.CountingCreditTypeId);

                // ตรวจสอบว่าไม่มี error
                cy.get('.invalid-feedback:visible').should('not.exist');

                // ถัดไป
                cy.get('#nextTabBtn').click();

                // ----------------------------------------
                // แท็บผู้ติดต่อ
                // ----------------------------------------

                // ตรวจสอบว่าอยู่หน้าผู้ติดต่อ
                cy.contains('h3', 'Contact Details').should('be.visible');

                // คลิกแก้ไขถ้าจำเป็น
                cy.get('body').then(($body) => {
                    if ($body.find('#editBtnContact').length > 0 && $body.find('#editBtnContact').is(':visible')) {
                        cy.get('#editBtnContact').click();
                    }
                });

                // กรอกผู้ติดต่อหลัก
                fillIfEmpty('#contact-title', data.Contact.Primary.Title);
                fillIfEmpty('#contact-first-name', data.Contact.Primary.FirstName);
                fillIfEmpty('#contact-last-name', data.Contact.Primary.LastName);
                fillIfEmpty('#contact-email', data.Contact.Primary.Email);
                fillPhoneIfInvalid('#contact-phone', data.Contact.Primary.Phone);
                fillIfEmpty('#job-function', data.Contact.Primary.JobFunction);

                // กรอกผู้ติดต่อรอง (ถ้ามี)
                if (data.Contact.Secondary) {
                    fillIfEmpty('#contact-title-2', data.Contact.Secondary.Title);
                    fillIfEmpty('#contact-first-name-2', data.Contact.Secondary.FirstName);
                    fillIfEmpty('#contact-last-name-2', data.Contact.Secondary.LastName);
                    fillIfEmpty('#contact-email-2', data.Contact.Secondary.Email);
                    fillPhoneIfInvalid('#contact-phone-2', data.Contact.Secondary.Phone);
                    fillIfEmpty('#job-function-2', data.Contact.Secondary.JobFunction);
                }

                // ถัดไป
                // cy.get('#nextTabBtn').click(); // เปิดใช้ถ้าต้องการไปต่อ

                // ส่งขออนุมัติ
                // cy.get('#submitForApproveBtn').click();
            });
        });
    });
});

