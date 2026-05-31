// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import noop from 'lodash/noop';
import React from 'react';
import {FormattedMessage, useIntl} from 'react-intl';

import {GenericModal} from '@mattermost/components';

type Props = {
    onConfirm: () => void;
    onExited: () => void;
}

function DeleteAllDraftsModal({
    onExited,
    onConfirm,
}: Props) {
    const {formatMessage} = useIntl();

    const title = formatMessage({
        id: 'drafts.confirm.bulk_delete.title',
        defaultMessage: 'Delete all drafts',
    });

    const confirmButtonText = formatMessage({
        id: 'drafts.confirm.bulk_delete.button',
        defaultMessage: 'Yes, delete all',
    });

    const message = (
        <FormattedMessage
            id='drafts.confirm.bulk_delete.text'
            defaultMessage='Are you sure you want to delete all drafts? This action cannot be undone.'
        />
    );

    return (
        <GenericModal
            confirmButtonText={confirmButtonText}
            confirmButtonVariant='destructive'
            handleCancel={noop}
            handleConfirm={onConfirm}
            modalHeaderText={title}
            onExited={onExited}
            compassDesign={true}
            autoFocusConfirmButton={true}
        >
            {message}
        </GenericModal>
    );
}

export default DeleteAllDraftsModal;
