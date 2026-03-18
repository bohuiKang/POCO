package com.poco.core.account.api.facade;

public interface AccountCommandFacade {
    Long upsertAccount(AccountSyncDto dto);
}
