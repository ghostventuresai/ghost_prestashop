// Import utils
import testContext from '@utils/testContext';

import {
  boDashboardPage,
  boDesignPositionsPage,
  boDesignPositionsHookModulePage,
  boLoginPage,
  type BrowserContext,
  dataModules,
  type Page,
  utilsPlaywright,
} from '@prestashop-core/ui-testing';
import {expect} from 'chai';

const baseContext: string = 'functional_BO_design_positions_transplantModule';

/*
Transplant a module to a hook (Symfony "Hook a module" form, feature flag hook_module_v2):
- Go to Design > Positions
- Open the "Hook a module" form
- Select a module, a hook and set an exception
- Save and check the module is transplanted to the hook
- Unhook the module to restore the initial state
 */
describe('BO - Design - Positions : Transplant a module', async () => {
  let browserContext: BrowserContext;
  let page: Page;

  const moduleToHook = dataModules.psBanner;
  const hookName: string = 'GraphEngine';
  const exceptions: string = 'contact';

  // before and after functions
  before(async function () {
    browserContext = await utilsPlaywright.createBrowserContext(this.browser);
    page = await utilsPlaywright.newTab(browserContext);
  });

  after(async () => {
    await utilsPlaywright.closeBrowserContext(browserContext);
  });

  it('should login in BO', async function () {
    await testContext.addContextItem(this, 'testIdentifier', 'loginBO', baseContext);

    await boLoginPage.goTo(page, global.BO.URL);
    await boLoginPage.successLogin(page, global.BO.EMAIL, global.BO.PASSWD);

    const pageTitle = await boDashboardPage.getPageTitle(page);
    expect(pageTitle).to.contains(boDashboardPage.pageTitle);
  });

  it('should go to \'Design > Positions\' page', async function () {
    await testContext.addContextItem(this, 'testIdentifier', 'goToPositionsPage', baseContext);

    await boDashboardPage.goToSubMenu(
      page,
      boDashboardPage.designParentLink,
      boDashboardPage.positionsLink,
    );
    await boDesignPositionsPage.closeSfToolBar(page);

    const pageTitle = await boDesignPositionsPage.getPageTitle(page);
    expect(pageTitle).to.contains(boDesignPositionsPage.pageTitle);
  });

  it('should go to \'Hook a module\' page', async function () {
    await testContext.addContextItem(this, 'testIdentifier', 'goToHookModulePage', baseContext);

    await boDesignPositionsPage.clickHeaderHookModule(page);

    const pageTitle = await boDesignPositionsHookModulePage.getPageTitle(page);
    expect(pageTitle).to.be.equal(boDesignPositionsHookModulePage.pageTitle);
  });

  it('should transplant the module to the hook', async function () {
    await testContext.addContextItem(this, 'testIdentifier', 'transplantModule', baseContext);

    await boDesignPositionsHookModulePage.setModule(page, moduleToHook);
    await boDesignPositionsHookModulePage.setHook(page, hookName);
    await boDesignPositionsHookModulePage.setExceptions(page, exceptions);

    const message = await boDesignPositionsHookModulePage.saveForm(page);
    expect(message).to.be.equal(boDesignPositionsPage.messageModuleAddedFromHook);
  });

  it('should check that the module is transplanted to the hook', async function () {
    await testContext.addContextItem(this, 'testIdentifier', 'checkModuleTransplanted', baseContext);

    const pageTitle = await boDesignPositionsPage.getPageTitle(page);
    expect(pageTitle).to.contains(boDesignPositionsPage.pageTitle);

    const isSelectionBoxVisible = await boDesignPositionsPage.selectHookModule(page, hookName, moduleToHook.tag);
    expect(isSelectionBoxVisible).to.equal(true);
  });

  it('should unhook the module to restore the initial state', async function () {
    await testContext.addContextItem(this, 'testIdentifier', 'unhookModule', baseContext);

    const textResult = await boDesignPositionsPage.unhookSelection(page);
    expect(textResult).to.equal(boDesignPositionsPage.messageModuleRemovedFromHook);
  });
});
