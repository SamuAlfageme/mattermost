// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {memo, useCallback, useEffect, useMemo} from 'react';
import {FormattedMessage} from 'react-intl';
import {useDispatch, useSelector} from 'react-redux';
import {useLocation} from 'react-router-dom';

import {getCurrentUser} from 'mattermost-redux/selectors/entities/common';
import {getTeammateNameDisplaySetting} from 'mattermost-redux/selectors/entities/preferences';
import {isScheduledPostsEnabled} from 'mattermost-redux/selectors/entities/scheduled_posts';
import {getCurrentTeamId} from 'mattermost-redux/selectors/entities/teams';
import {getStatusForUserId} from 'mattermost-redux/selectors/entities/users';
import {displayUsername} from 'mattermost-redux/utils/user_utils';

import {removeAllDrafts} from 'actions/views/drafts';
import {selectLhsItem} from 'actions/views/lhs';
import {openModal} from 'actions/views/modals';
import {suppressRHS, unsuppressRHS} from 'actions/views/rhs';
import type {Draft} from 'selectors/drafts';
import {makeGetDrafts} from 'selectors/drafts';

import DraftList from 'components/drafts/draft_list';
import DeleteAllDraftsModal from 'components/drafts/draft_actions/delete_all_drafts_modal';

import type {GlobalState} from 'types/store';
import {LhsItemType, LhsPage} from 'types/store/lhs';
import {DRAFT_URL_SUFFIX, ModalIdentifiers} from 'utils/constants';

import DraftsAndSchedulePostsPageHeader from './drafts_and_schedule_posts_page_header';
import DraftsAndSchedulePostsTabs from './drafts_and_schedule_posts_tabs';

import './drafts_and_schedule_posts.scss';

const EMPTY_DRAFTS: Draft[] = [];

function Drafts() {
    const dispatch = useDispatch();
    const location = useLocation();

    const scheduledPostsEnabled = useSelector(isScheduledPostsEnabled);
    const currentTeamId = useSelector(getCurrentTeamId);

    // We would need to get drafts here early since its needed by the draft list component
    const getDrafts = useMemo(() => makeGetDrafts(), []);
    const drafts = useSelector(getDrafts);

    const currentUser = useSelector(getCurrentUser);
    const userStatus = useSelector((state: GlobalState) => getStatusForUserId(state, currentUser.id));

    const teammateNameDisplaySetting = useSelector(getTeammateNameDisplaySetting);
    const userDisplayName = useMemo(() => displayUsername(currentUser, teammateNameDisplaySetting), [currentUser, teammateNameDisplaySetting]);
    const showDeleteAllDrafts = drafts.length > 0 && (!scheduledPostsEnabled || location.pathname.includes(DRAFT_URL_SUFFIX));
    const handleOpenDeleteAllModal = useCallback(() => {
        dispatch(openModal({
            modalId: ModalIdentifiers.DELETE_ALL_DRAFTS,
            dialogType: DeleteAllDraftsModal,
            dialogProps: {
                onConfirm: () => dispatch(removeAllDrafts(currentTeamId)),
            },
        }));
    }, [currentTeamId, dispatch]);

    const deleteAllDraftsButton = showDeleteAllDrafts ? (
        <button
            type='button'
            className='btn btn-tertiary Drafts__deleteAllButton'
            onClick={handleOpenDeleteAllModal}
        >
            <i
                className='icon icon-trash-can-outline'
                aria-hidden='true'
            />
            <span>
                <FormattedMessage
                    id='drafts.bulk_delete.button'
                    defaultMessage='Delete all drafts'
                />
            </span>
        </button>
    ) : null;

    // When Drafts component mounts, select Drafts in the LHS
    // and suppress the RHS and restore RHS when component unmounts
    useEffect(() => {
        dispatch(selectLhsItem(LhsItemType.Page, LhsPage.Drafts));
        dispatch(suppressRHS);

        return () => {
            dispatch(unsuppressRHS);
        };
    }, [dispatch]);

    if (scheduledPostsEnabled) {
        return (
            <DraftsAndSchedulePostsPageHeader right={deleteAllDraftsButton}>
                <DraftsAndSchedulePostsTabs
                    drafts={drafts || EMPTY_DRAFTS}
                    currentUser={currentUser}
                    userDisplayName={userDisplayName}
                    userStatus={userStatus}
                />
            </DraftsAndSchedulePostsPageHeader>
        );
    }

    return (
        <DraftsAndSchedulePostsPageHeader right={deleteAllDraftsButton}>
            <DraftList
                drafts={drafts || EMPTY_DRAFTS}
                currentUser={currentUser}
                userDisplayName={userDisplayName}
                userStatus={userStatus}
            />
        </DraftsAndSchedulePostsPageHeader>
    );
}

export default memo(Drafts);
