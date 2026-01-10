/**
 * OpenTCG Frontend - Card Editor Page
 * Page component for creating and editing custom Pokemon cards
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CardEditor } from '../components/CardEditor';
import { ROUTES } from '../../../../shared/constants';

/**
 * Card Editor Page component
 */
export const CardEditorPage: React.FC = () => {
  const navigate = useNavigate();

  const handleSuccess = (_instanceId: string) => {
    // Navigate to the created card's detail page
    // Note: The cardId format for editor-created cards is "editor-{pokemonName}-{pokemonNumber}"
    // We'll need to construct the cardId from the response, but for now we can navigate to search
    navigate(ROUTES.SEARCH);
  };

  const handleCancel = () => {
    navigate(ROUTES.HOME);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <CardEditor onSuccess={handleSuccess} onCancel={handleCancel} />
    </div>
  );
};

export default CardEditorPage;

