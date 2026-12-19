declare namespace validateRfc {
  type ErrorCode =
    | 'INVALID_FORMAT'
    | 'INVALID_DATE'
    | 'INVALID_VERIFICATION_DIGIT'
    | 'FORBIDDEN_WORD';

  type RfcType = 'company' | 'person' | 'foreign' | 'generic';

  interface Options {
    omitVerificationDigit?: boolean;
  }

  interface ValidResult {
    isValid: true;
    rfc: string;
    type: RfcType;
    errors?: undefined;
  }

  interface InvalidResult {
    isValid: false;
    rfc: null;
    type: null;
    errors: ErrorCode[];
  }

  type Result = ValidResult | InvalidResult;
}

declare function validateRfc(rfc: string, options?: validateRfc.Options | null): validateRfc.Result;

export = validateRfc;
