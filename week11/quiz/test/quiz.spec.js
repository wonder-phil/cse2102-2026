const { Builder, By, until } = require('selenium-webdriver');
const assert = require('node:assert/strict');
const chrome = require('selenium-webdriver/chrome');

const questions = require('../src/model/basic_questions.json');

const URL = process.env.TEST_URL || 'http://localhost:3000';
const TIMEOUT = 5000;

describe('Quiz Functional Tests', function () {

    this.timeout(120000);

    let driver;

    beforeEach(async function () {

        const options = new chrome.Options();

        options.addArguments('--headless=new');
        options.addArguments('--no-sandbox');
        options.addArguments('--disable-dev-shm-usage');

        driver = await new Builder()
            .forBrowser('chrome')
            .setChromeOptions(options)
            .build();

        await driver.get(URL);
    });

    afterEach(async function () {

        if (driver) {
            await driver.quit();
        }
    });


    // Locate a question by its unique ID.
    async function getQuestion(questionId) {

        return await driver.wait(
            until.elementLocated(
                By.id(`question-${questionId}`)
            ),
            TIMEOUT
        );
    }


    // Locate an answer by its unique ID.
    async function getAnswer(questionId, answerId) {

        return await driver.wait(
            until.elementLocated(
                By.id(`answer-${questionId}-${answerId}`)
            ),
            TIMEOUT
        );
    }


    // Click an answer using its unique ID.
    async function clickAnswer(questionId, answerId) {

        const answer = await getAnswer(questionId, answerId);

        await driver.wait(
            until.elementIsVisible(answer),
            TIMEOUT
        );

        await answer.click();
    }


    // Verify and dismiss a JavaScript alert.
    async function verifyAlert(expected) {

        const alert = await driver.wait(
            until.alertIsPresent(),
            TIMEOUT
        );

        const actual = await alert.getText();

        await alert.accept();

        assert.equal(actual, expected);
    }


    // Click Done and verify the total score.
    async function verifyScore(score, count) {

        const button = await driver.findElement(
            By.id('done-button')
        );

        await button.click();

        await verifyAlert(
            `Total score: ${score}/${count}`
        );
    }


    // TEST 1: Verify all questions.
    it('should display all questions', async function () {

        for (const question of questions) {

            const element = await getQuestion(question.id);

            const heading = await element.findElement(
                By.tagName('h2')
            );

            assert.equal(
                await heading.getText(),
                question.question
            );
        }
    });


    // TEST 2: Verify all answers exist.
    it('should display all answers', async function () {

        for (const question of questions) {

            for (const answer of question.answers) {

                const element = await getAnswer(
                    question.id,
                    answer['answer-id']
                );

                assert.equal(
                    await element.isDisplayed(),
                    true
                );

                assert.equal(
                    await element.getAttribute('value'),
                    String(answer.isCorrect)
                );
            }
        }
    });


    // TEST 3: Click a correct answer.
    it('should accept a correct answer', async function () {

        const question = questions.find(q =>
            q.answers.some(a => a.isCorrect === true)
        );

        const answer = question.answers.find(
            a => a.isCorrect === true
        );

        await clickAnswer(
            question.id,
            answer['answer-id']
        );

        await verifyAlert('You are correct!');

        await verifyScore(1, 1);
    });


    // TEST 4: Click an incorrect answer.
    it('should accept an incorrect answer', async function () {

        const question = questions.find(q =>
            q.answers.some(a => a.isCorrect === false)
        );

        const answer = question.answers.find(
            a => a.isCorrect === false
        );

        await clickAnswer(
            question.id,
            answer['answer-id']
        );

        await verifyAlert('Sorry - not correct');

        await verifyScore(0, 1);
    });


    // TEST 5: Answer every question correctly.
    it('should calculate a perfect score', async function () {

        for (const question of questions) {

            const answer = question.answers.find(
                a => a.isCorrect === true
            );

            await clickAnswer(
                question.id,
                answer['answer-id']
            );

            await verifyAlert('You are correct!');
        }

        await verifyScore(
            questions.length,
            questions.length
        );
    });


    // TEST 6: Answer every question incorrectly.
    it('should calculate a zero score', async function () {

        for (const question of questions) {

            const answer = question.answers.find(
                a => a.isCorrect === false
            );

            await clickAnswer(
                question.id,
                answer['answer-id']
            );

            await verifyAlert('Sorry - not correct');
        }

        await verifyScore(0, questions.length);
    });


    // TEST 7: Submit without answering any questions.
    it('should initially have a zero score', async function () {

        await verifyScore(0, 0);
    });

});