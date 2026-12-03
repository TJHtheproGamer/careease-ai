package careease.account;

import careease.care.Caregiver;
import careease.core.CareEaseSystem;

/** What a working family link opens: whose data it is and which caregiver is looking. */
public class FamilyAccess {
    private final Account account;
    private final CareEaseSystem system;
    private final Caregiver caregiver;

    public FamilyAccess(Account account, CareEaseSystem system, Caregiver caregiver) {
        this.account = account;
        this.system = system;
        this.caregiver = caregiver;
    }

    public Account getAccount() { return account; }
    public CareEaseSystem getSystem() { return system; }
    public Caregiver getCaregiver() { return caregiver; }
}
